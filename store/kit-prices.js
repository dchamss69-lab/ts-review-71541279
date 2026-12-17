/* Single source for kit prices. Store pages and homepage cards both read from here. */
window.TS_KITP={
 mangoFrom:products=>Math.min(...Object.values(products).filter(p=>p.cat==='kits-mango'&&p.status==='ok'&&p.price>0).map(p=>p.price)),
 ap:87,shelly:149,
 tk:{hishen:{450:749,900:1199,1800:2389},rich:{450:809,900:1309,1800:2629},callsun:{450:769,900:1229,1800:2469},seraphim:{450:659,900:1009,1800:2029}},
 flex:{m400:769,z450:1099,z480:1149,m500:929,m400x2:1239,z450x2:1849,m500x2:1609}
};
