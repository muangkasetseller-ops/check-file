function parseSheet(pages){
  const FIX=[["ํ่า","้ำ"],["นื่อ","นื้อ"],["ติ่ง","ติ้ง"],["ชิ่น","ชิ้น"],["ทั่ง","ทั้ง"],["ตั่ง","ตั้ง"]];
  const clean=s=>{s=s.replace(/\u0000/g,"่");for(const[a,b]of FIX)s=s.split(a).join(b);return s};
  let meta=null,orders="",ship=[],items=[],cols={u:361,b:428,p:485};
  for(const its of pages){
    const rows=new Map();
    for(const it of its){if(!it.s)continue;const y=Math.round(it.y);let k=[...rows.keys()].find(v=>Math.abs(v-y)<=2);if(k===undefined){k=y;rows.set(k,[])}rows.get(k).push(it)}
    const ys=[...rows.keys()].sort((a,b)=>b-a);
    let shipNames=null;
    for(const y of ys){
      const r=rows.get(y).sort((a,b)=>a.x-b.x);
      const line=r.map(t=>t.s).join("");
      const m=line.match(/(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}(?::\d{2})?):\s*([A-Z]{4})(?::\s*([A-Z0-9]+))?/);
      if(m&&!meta){meta={date:m[1],time:m[2],code:m[3],sub:m[4]||""};const o=line.match(/(\d+)\s*Orders/i);if(o)orders=o[1];continue}
      const first=r.find(t=>t.s.trim());if(!first)continue;
      const ft=clean(r.filter(t=>t.x<first.x+40).map(t=>t.s).join("")).trim();
      if(/^ขนส่ง/.test(ft)){shipNames=[];for(const t of r.filter(t=>t.x>first.x+40)){if(!t.s.trim())continue;shipNames.push({x:t.x,n:t.s.trim()})}continue}
      if(/^กล่อง/.test(ft)&&shipNames){const vals=r.filter(t=>t.x>first.x+40&&t.s.trim());ship=shipNames.map(sn=>{const v=vals.reduce((b,t)=>!b||Math.abs(t.x-sn.x)<Math.abs(b.x-sn.x)?t:b,null);return[sn.n,v?v.s.trim():""]});continue}
      if(/ห.*น.*วย/.test(line)&&/หี/.test(line)){
        const hu=r.find(t=>/^ห/.test(t.s)&&t.x>250),hb=r.find(t=>/^หี/.test(t.s)),hp=r.find(t=>/^ชิ/.test(t.s));
        if(hu&&hb&&hp)cols={u:hu.x-6,b:hb.x-15,p:hp.x-10};
        continue}
      if(first.x<110&&/^[A-Z][A-Z0-9]{4,11}$/.test(first.s.trim())){
        const rest=r.filter(t=>t!==first);
        const name=clean(rest.filter(t=>t.x<cols.u).map(t=>t.s).join("")).replace(/\s+/g," ").trim();
        const unit=clean(rest.filter(t=>t.x>=cols.u&&t.x<cols.b).map(t=>t.s).join("")).replace(/\s+/g,"").trim();
        const bx=rest.filter(t=>t.x>=cols.b&&t.x<cols.p).map(t=>t.s).join("").trim();
        const pc=rest.filter(t=>t.x>=cols.p).map(t=>t.s).join("").trim();
        let nm=name;if((nm.match(/\(/g)||[]).length>(nm.match(/\)/g)||[]).length)nm+=")";
        items.push([first.s.trim(),nm,unit,Number(bx)||0,Number(pc)||0]);
      }
    }
  }
  if(!meta)throw new Error("ไม่พบหัวใบ (วันที่/รหัสแพลตฟอร์ม)");
  if(!items.length)throw new Error("ไม่พบรายการสินค้า");
  return {id:meta.code+"|"+meta.date+" "+meta.time,code:meta.code,sub:meta.sub,date:meta.date,time:meta.time,orders,ship,items};
}
if(typeof module!=="undefined")module.exports=parseSheet;
