import {describe,it,expect,vi} from "vitest";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {PROGRAMS,publishProgram} from "@/lib/programs-data";
import {emptyProfile,evaluateProgram,findMatches} from "@/lib/eligibility-engine";
import {buildWidgetData} from "@/lib/widget-data";
import {flightTier,cancellationNoticeExemption as exempt} from "@/lib/reference-values";
import {AUDIT_CORRECTIONS} from "@/lib/audit-corrections";
import {GET as csv} from "@/app/api/open-data/csv/route";
import {NextRequest} from "next/server";
describe("Publication controls",()=>{
 it("removes unsafe facts, signals review without a negative decision and restores verified entries",()=>{
   const i=PROGRAMS.findIndex(p=>p.id==="ca-oas"), verified=PROGRAMS[i];
   const profile={...emptyProfile,country:"Canada",age:70,residency:"citizen"};
   const held=publishProgram({...verified,verification:{...verified.verification,status:"needs-review",reason:"Fixture only"}});
   try{
     PROGRAMS[i]=held;
     expect(JSON.stringify(held)).not.toContain("762.50");
     expect(held.sourceUrl).toBe(verified.sourceUrl);
     expect(evaluateProgram(held,profile).verdict).toBe("needs-review");
     expect(findMatches(profile).some(m=>m.program.id===held.id)).toBe(false);
     expect(buildWidgetData().programs.some(p=>p.id===held.id)).toBe(false);
   }finally{PROGRAMS[i]=verified}
   expect(findMatches(profile).some(m=>m.program.id===verified.id)).toBe(true);
   expect(buildWidgetData().programs.some(p=>p.id===verified.id)).toBe(true);
 });
 it("does not publish a record with a missing source",()=>{
   expect(publishProgram({...PROGRAMS[0],sourceUrl:""}).verification.status).toBe("needs-review");
 });
 it("generates CSV without outbound requests or runtime logging",async()=>{
   const fetchSpy=vi.spyOn(globalThis,"fetch"), log=vi.spyOn(console,"log");
   try{
     const res=await csv(new NextRequest("https://civicclaim.tech/api/open-data/csv"));
     expect(res.status).toBe(200);
     expect(await res.text()).toContain("ca-oas");
     expect(fetchSpy).not.toHaveBeenCalled();expect(log).not.toHaveBeenCalled();
   }finally{fetchSpy.mockRestore();log.mockRestore()}
 });
 it("pins both archived downloads and the corrected-scenario overlap",()=>{
   const bytes=readFileSync("data/audits/benefits-hallucination-2026-12.json");
   expect(createHash("sha256").update(bytes).digest("hex")).toBe("fde06950b867078b1eb500e2bbcc3d8b35e0e01657361205c21717c1446b1888");
   expect(createHash("sha256").update(readFileSync("data/audits/scenarios.json")).digest("hex")).toBe("ac1360ae0930f8ad6358bfbd04fb3dc254aad1460b9fcb59dafa5129c84a5c4a");
   const rows:{scenarioId:string,verdict:string}[]=JSON.parse(bytes.toString()).models.flatMap((m:{results:unknown[]})=>m.results);
   const ids=new Set(AUDIT_CORRECTIONS.map(x=>x.scenarioId));
   for(const known of [true,false]){
     const group=rows.filter(r=>ids.has(r.scenarioId)===known);
     expect(["correct","wrong","unparsed"].map(v=>group.filter(r=>r.verdict===v).length)).toEqual(known?[6,19,7]:[30,11,7]);
   }
 });
 it("preserves both SSI years and labels both quarterly limits after midnight",()=>{
   vi.useFakeTimers();
   try {
    for(const at of ["2026-12-31T23:59Z","2027-01-01T00:00Z"]){
      vi.setSystemTime(new Date(at));
      const amounts=new Map(buildWidgetData().programs.map(p=>[p.id,p.amount]));
      expect(amounts.get("us-ssi")).toContain("$994 in 2026 and $1,029 in 2027");
      for (const id of ["ca-oas","ca-gis"]) {
        expect(amounts.get(id)).toContain("Q4 2026");
        expect(amounts.get(id)).toContain("Q1 2027");
      }
      expect(amounts.get("ca-dtc")).toContain("reduction up to C$1,448");
      expect(amounts.get("uk-pension-credit")).toContain("£238.00");
    }
   }finally{vi.useRealTimers()}
 });
 it("pairs each Canadian maximum with its own quarter and income thresholds in the widget and export",()=>{
   const pack=JSON.parse(readFileSync("public/data/civicclaim-rules.v1.json","utf8"));
   const widget=buildWidgetData().programs;
   for (const [id,oldRates,newRates] of [
     ["ca-oas",["762.50"],["765.55"]],
     ["ca-gis",["1,138.90","23,112","55,392","685.56","30,528","42,768"],["1,143.46","23,208","55,632","688.30","30,672","42,960"]]
   ] as const) {
     const amount=widget.find(p=>p.id===id)!.amount!;
     const [oldPeriod,newPeriod]=amount.split("Jan–Mar 2027 (Q1 2027)");
     expect(oldPeriod).toContain("Oct–Dec 2026 (Q4 2026)");
     for(const value of oldRates) expect(oldPeriod).toContain("C$"+value);
     for(const value of newRates) expect(newPeriod).toContain("C$"+value);
     expect(JSON.stringify(pack)).toContain(amount);
   }
 });
 it("includes middle tier and exact notice boundaries",()=>{
   expect([1500,1501,3500,3501].map(km=>flightTier(km,false))).toEqual([250,400,400,600]);
   expect(flightTier(4200,true)).toBe(400);
   expect(exempt(14)).toBe(true);expect(exempt(13)).toBe(false);
   expect(exempt(7,{earlyHours:2,lateHours:3.9})).toBe(true);
   expect(exempt(7,{earlyHours:2,lateHours:4})).toBe(false);
   expect(exempt(6,{earlyHours:1,lateHours:2})).toBe(false);
   expect(exempt(6,{earlyHours:1,lateHours:1.9})).toBe(true);
 });
});
