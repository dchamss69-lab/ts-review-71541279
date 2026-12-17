/* Editorial detail layer. Research references stay in the data, never in purchase navigation. */
(()=>{
const P=window.TS_PRODUCTS;
const notes={
P1:'Each of the two trackers adjusts to its own panel input. When one panel is partly shaded, the other can keep working at its own operating point. This is a grid-connected inverter, not stored backup power.',
P3:'Three independent trackers optimize incoming DC power. Four connector pairs do not mean four independent trackers. Match the array to the input limits before choosing a configuration.',
P4:'The inverter converts DC power into household AC. The battery stores some of the energy for later. The storage rating tells you how much it holds, not how much power a single appliance can draw.',
R1a:'Dual glass protects both faces. The back can harvest reflected light when it has clearance above the ground. The 450 W rating refers to the front side.',
R1b:'The 900 W rating is the sum of two front-side ratings. Rear-side generation depends on clearance and the surface beneath the panels. A compatible inverter is separate.',
R1c:'The array rating adds four front-side panel ratings. Actual AC output also depends on sunlight and the inverter limits. This is a panel pack, not a complete kit.',
'R-RICH450':'The cell contacts carry current across each cell. The second active face can collect reflected light. Check the listed quantity rather than using the shipping photo to determine pack size.',
'R-REN400':'N-type describes the silicon cells. The rear face uses reflected light, so mounting directly against an opaque surface reduces its contribution.',
R3:'The panel can collect light on both sides. The operating voltage and current describe normal power production; the open-circuit and short-circuit figures are separate equipment limits.',
R2:'The rear cells collect reflected sunlight. Allow room for the listed frame dimensions and check the open-circuit voltage and short-circuit current against the receiving equipment.',
H495:'This panel uses glass on both faces without a conventional perimeter frame. Confirm mounting hardware specifically supports frameless glass before choosing a rack.',
BULK:'Compare freight and total delivered cost per panel. A quote depends on the exact model, pack count, delivery address and unloading arrangements.',
F4:'The folding sections reduce packed size. Check the voltage and current limits of the charging port before pairing it with a power station.',
F12:'The composite front face folds for transport. Leave the back exposed if you want reflected light to reach the rear cells.',
F2:'The reinforced folding face makes this a portable alternative to a framed glass panel. The 40 V operating point is different from the higher open-circuit voltage.',
F3a:'The panel folds into a smaller footprint for storage. Check its open-circuit voltage against the input limit of your station, including cold-weather conditions.',
F9:'This model collects light on its front face only. Its ingress rating does not mean that every connected device is weatherproof.',
F1:'The three sections fold together for transport. The rear surface can produce additional energy when reflected light reaches it.',
'F-Z180':'This single-sided design collects sunlight from the front. Point that surface toward the sun and keep all folding sections clear of shade.',
'F-REN-F200':'The flexible construction follows shallow curves. It is intended for supported surfaces, not repeated folding like a portable suitcase panel.',
'F-CALL220':'Folding sections make the array easier to transport. Check the receiving device’s voltage, current and connector requirements before pairing.',
A1:'Two adjustable supports form a set for one panel. A two-panel kit uses two sets, or four individual supports. The tilt range changes how directly sunlight reaches the panel.',
ACALL:'The adjustable arms set panel tilt. Check frame width and hole placement, not just the panel wattage.',
'A-PF46':'Slotted rails give you room to align mounting points. The 46-inch measurement refers to the mount, not a universal panel size.',
'A-CALL41':'Pre-drilled mounting points simplify alignment. Confirm the panel’s frame pattern and mounting surface are compatible.',
ACALLSM:'The telescoping legs adjust the height of the back edge. This compact model is for smaller panels, not the 450 W rigid builder.',
AZ:'Z brackets hold a framed panel above a supporting surface. They are fixed brackets rather than an adjustable tilt stand.',
ACABLE:'The two conductors extend both sides of a solar circuit. The gauge describes wire size; connector compatibility and run length still matter.',
M1:'The gateway monitors power flow at the home so a compatible system can manage export to the grid. The PV kit rating is not a promise of continuous AC output or backup during an outage.',
'M1-LITE':'This cable-equipped version omits the full gateway. Do not assume it provides the same monitoring or export controls as the gateway package.',
M2:'Each microinverter tracks a separate panel. The trunk cable collects their AC output. The gateway monitors site power flow. This hardwired system requires a qualified electrician, and permits and utility approval may be required.',
B3A:'The battery stores energy for later use. Its AC inverter supplies running loads; the higher surge rating is only for brief startup demand. Solar charging is limited separately.',
B3B:'The battery stores just over 3 kWh. The output rating limits simultaneous demand, so check appliance startup loads as well as average consumption.',
'B-BLU-FP':'A refrigerator cycles on and off. Startup demand determines whether it can start, while average consumption and battery capacity determine runtime.',
'B-BLU-BC200':'This module adds stored energy through a compatible base unit. It does not have the same role as a standalone power station or add a second AC inverter.',
'K-BLU-4032':'The second battery doubles energy storage. Both batteries feed the same base inverter, so the output rating does not double.',
B1A:'The inverter can briefly handle a higher startup load than it can run continuously. Use the lower rated figure when adding up appliances.',
B1B:'Lithium iron phosphate cells store DC energy. The inverter converts it to AC for household loads. The surge rating is for short startup peaks only.',
B1C:'The battery holds about two kilowatt-hours. Running several AC appliances at once divides the available output among them and shortens runtime.',
'B-J-HP3600':'Expansion batteries can extend runtime without changing the base unit’s continuous AC rating. Extra storage modules are not assumed in the base capacity.',
'B-J-E5000':'The unit supports both 120 V and 240 V loads. Connecting household circuits requires compatible transfer equipment rather than an ordinary wall outlet.',
'B-J-RC1000':'The reserve feature can hold back a portion of the charge for an outage. An expansion battery increases stored energy, not the rated output of the inverter.',
'B-J-RC2000':'The inverter supports larger household loads than the 1000 Plus v2. Compare the total running watts with the rated output and allow for motor startup.',
'EF-R2':'The inverter supplies low-power AC devices. For USB electronics, direct DC charging avoids converting battery power to AC and back again.',
'EF-R2P':'The larger battery and higher running output support more demanding loads than the standard RIVER 2. A separate solar input can recharge it during daylight.',
'EF-T200':'This DC-only pack supplies compatible devices directly. It has no household AC outlet, so it is not a substitute for an AC power station.',
'EF-D2M':'Expansion batteries increase the energy available between charges. The AC inverter rating still determines the combined appliance load.',
'EF-D3':'The AC outlets share the total rated wattage. Brief motor startup demand can be higher, but ongoing loads must stay within the continuous rating.',
'EF-D3P':'Solar charging and AC output have separate limits. A larger solar array does not increase the maximum wattage available at the outlets.',
'EF-D3UP':'The base battery can be expanded with compatible modules. Use the base capacity when estimating runtime unless extra batteries are included.',
'EF-D3800':'The rated output is for sustained loads. The higher surge figure covers brief peaks such as a compressor starting, not an additional continuous load.',
B4A:'Split-phase output supports compatible 120 V and 240 V equipment. Battery capacity determines duration, while output and voltage determine which loads it can serve.',
'M-E':'This portable station combines storage and an inverter. Values refer to one unit; larger paired configurations require additional hardware.',
'FR-ANK-EF2':'The battery runs the cooling system away from a vehicle outlet. Ambient temperature, lid openings and the chosen temperature all affect runtime.',
'FR-BLU-MC':'A compressor actively removes heat rather than relying on ice packs. Refrigeration, freezing and making ice have different power demands.',
'FR-EF-GC55':'Separate zones let you chill and freeze at different settings. Their maximum temperature difference limits which combinations can run together.',
'EF-DPUX':'An inverter module sets the available power, while battery modules determine the energy stored. Whole-home operation also depends on compatible transfer equipment.',
'EF-SHP3':'The panel manages which household circuits receive backup power. It does not store energy. A compatible backup system and professional installation are required.',
'B-ANK-E10':'The batteries store energy and the power module supplies AC to household loads. With two batteries, Turbo output can reach 10 kW for up to 90 minutes. That is not an all-day rating. Confirm the transfer equipment included in your package.',
P7:'This proposed battery stores energy for later use. The capacity is from preliminary information; final U.S. compatibility and availability are not confirmed.',
'B-MARS-E3':'AC-coupled storage connects on the AC side of a compatible system. Regional versions can differ in grid requirements and power limits.',
'RES1010BS-48LFP-US':'The inverter converts stored DC energy into household AC. The battery’s 10 kWh rating describes energy, while the inverter’s 10 kW rating describes power. This off-grid system is separate from the plug-in kits.',
G1a:'White ceramic provides a light backdrop for the Transcendent Solar photo design.',
G1b:'The navy speckled finish distinguishes this camp-style mug from the white photo mug.',
G4:'Sport-Wick fabric is designed to move moisture away from the skin. The fleece layer adds warmth.',
G5:'The printed surface brings the Transcendent Solar photo design to a desktop accessory.',
G6b:'The recycled-aluminum body gives this writing pen a metal finish, unlike the Colorama options.',
G10:'A wearable holder for a work badge or event pass. The listed item is the lanyard.',
G2N:'Mesh panels allow airflow. The snapback closure adjusts at the rear rather than relying on a fitted size.'
};
const specs={
P1:'900 VA maximum · 2 independent MPPT inputs · 26–60 V MPPT range · Bluetooth and Wi-Fi · North American model 140219',
P3:'120 V AC · 60 Hz · 3 MPPT trackers · 4 PV connector pairs · 16–60 V tracking range · 60 V maximum input · 20 V startup · 1,200 W nominal AC rating',
P4:'1.92 kWh storage · Integrated grid-tied inverter · Up to 1,200 W on-grid under specified conditions',
R1a:'450 W front rating · Dual-glass bifacial · N-type cells · 1,762 × 1,134 × 30 mm · About 52 lb',
R1b:'2 × 450 W · 900 W combined · Bifacial N-type · 1,762 × 1,134 × 30 mm per panel · About 52 lb each',
R1c:'4 × 450 W · 1,800 W combined · Dual-glass bifacial · About 52 lb each · Panels only',
M1:'1,200 W PV kit · Full Zero-Export Gateway · 4-in-1 cable · 16–60 V MPPT range per microinverter · 97% CEC efficiency',
'M1-LITE':'1,200 W PV kit · Connection cable included · Full Zero-Export Gateway not included',
M2:'10 × 500 VA · 5 kW class · 240 V or 208 V line-to-line · Smart Gateway Lite · 10-in-1 trunk cable · 16–60 V MPPT per unit · 97% CEC efficiency · NEMA 6P / IP68',
A1:'One adjustable set · Two aluminum supports per panel · 49.6 in support arm · 30–60° tilt',
ACALL:'44 in mount · Aluminum alloy · Up to 1,134 mm panel width · 10–40° adjustment',
'A-CALL41':'41 in mount · Adjustable angle · Pre-drilled holes · Fastener set',
'A-PF46':'46 in rails · Slotted aluminum · Adjustable tilt · Two-set package',
'B-ANK-E10':'12 kWh storage · 1 power module · 2 battery modules · 10 kW Turbo with two batteries · Up to 90 minutes at Turbo output',
'B-BLU-FP':'2,016 Wh storage · 1,800 W continuous output · BlueCell 200 expansion support',
'EF-D3800':'3,763 Wh capacity · 3,600 W rated AC · 7,200 W surge · Approx. 67.46 lb',
'FR-EF-GC55':'55 L capacity · Two temperature zones · −4°F to 68°F settings · Up to 39.6°F difference between zones',
'RES1010BS-48LFP-US':'10 kWh package · 51.2 V, 200 Ah LiFePO4 battery · 48 V, 10 kW inverter · Two MPPT trackers · RES1010BS-48LFP-US',
G1a:'White ceramic · Photo print',G1b:'Campfire style · Speckled navy finish',G4:'Tech Fleece · Sport-Wick · Dark smoke',G5:'Mouse pad · Transcendent Solar photo print',G6b:'Top Elegance · Recycled aluminum body',G10:'Lexa lanyard · Transcendent Solar branding',G2N:'New Era · Mesh panels · Adjustable snapback'
};
const more={B3A:'120 V AC · 3,000 W surge · 10 ms UPS transfer',B1A:'3,000 W AC surge',B1B:'4,000 W surge · LiFePO4 · 31.97 lb','B-J-HP3600':'Expandable to 21 kWh','B-J-E5000':'Approx. 81.57 lb','EF-R2':'Approx. 7.8 lb · 3,000 cycles to 80% or more','EF-R2P':'Approx. 18.2 lb · 3,000 cycles to 80% or more','EF-T200':'Lithium iron phosphate cells','EF-D2M':'LiFePO4 · 3,000 cycles to 80% or more','EF-D3':'LiFePO4 · Six AC outlets','EF-D3P':'LiFePO4 · 3,600 W surge','EF-D3UP':'LiFePO4 · 7,200 W surge','M-E':'Approx. 100.1 lb','FR-ANK-EF2':'42 qt · LFP battery','FR-BLU-MC':'Compressor cooling','K-BLU-4032':'1,800 W base output'};
for(const [k,p] of Object.entries(P)){
 let note=notes[k];
 if(k.startsWith('R-Z'))note='The 16 busbars collect electrical current across each cell. '+(k==='R-Z100'?'The rigid glass construction is intended for a supported mounting surface.':'Both faces collect light. Rear-side gain depends on reflected sunlight and clearance, not just the rated wattage.');
 if(k==='F-REN400'||k==='F-REN220')note='The suitcase folds for transport. Open it on its kickstands and match the receiving device to the panel input requirements. The IP68 connector rating does not cover the entire connected system.';
 if(/^P5-/.test(k))note='A microinverter converts panel DC into AC. The '+k.slice(3)+' W version is a preview. Final U.S. electrical specifications and compatible panel combinations are pending.';
 if(/^C\d/.test(k))note='The matched pair extends both conductors by '+k.slice(1)+' feet. A longer run can increase voltage drop, so choose the shortest suitable length and confirm connector compatibility.';
 if(/^G7-/.test(k))note='The flexible neoprene sleeve slows heat transfer between your hand and the can. The '+(k.endsWith('NAVY')?'navy':'white')+' version carries the Transcendent T.';
 if(/^G2-/.test(k))note='The Flexfit design uses a stretch fit instead of a snapback closure. The embroidered mark sits on the '+(k.endsWith('NAVY')?'navy':'white')+' cap.';
 if(/^G3-/.test(k))note='The full zipper makes the stretch jacket easy to layer. Check the listed '+(k.endsWith('W')?'women’s':'men’s')+' size range before ordering.';
 if(/^G6[A-Z]/.test(k))note='The Colorama model has a '+(k.endsWith('BLUE')?'white and blue':'white')+' exterior. This describes the pen body, not the ink color.';
 if(k==='M2')p.desc='A hardwired solar package with ten microinverters and a monitoring gateway. Panels are separate. Professional installation is required.';
 if(k==='M1-LITE')p.desc='A Mango Power S package with the connection cable but without the full monitoring gateway.';
 if(k==='B-ANK-E10')p.desc='A modular home battery system for keeping selected household circuits powered during outages.';
 if(k==='RES1010BS-48LFP-US')p.desc='A single-battery system for off-grid homes and cabins. This is not a plug-in solar kit.';
 if(k==='H495')p.specs='495 W · Frameless bifacial glass · 70 × 45 in · 210 mm cells · Electrical limits pending confirmation';
 if(k==='F4')p.specs='400 W · Bifacial folding panel · '+p.specs.replaceAll('：',': ');
 if(['F2','F3a','F1'].includes(k))p.specs=p.name.match(/\d+W/)[0]+' · '+p.specs;
 if(k==='B3B')p.specs+=' · Portable power station';
 if(k==='B1C')p.specs+=' · Explorer v2 series';
 if(k==='B-BLU-BC200')p.specs+=' · Requires compatible FridgePower base';
 if(k==='B-MARS-E3')p.specs+=' · AC-coupled system';
 if(k==='EF-DPUX')p.specs+=' · Up to 36 kW with three inverters';
 if(k==='B-J-RC1000'||k==='B-J-RC2000')p.specs+=' · Red Cross Edition · Expandable storage';
 if(k==='B4A')p.specs+=' · 5,800 W maximum solar input';
 p.specs=specs[k]||p.specs;
 if(k==='F-Z180')p.specs='180 W · Single-sided · N-type 16BB · Foldable';
 if(k==='F-CALL220')p.specs='220 W · N-type cells · Folding portable panel';
 if(k==='AZ')p.specs='Z-shaped brackets · Fixed mount · 40–700 W panel range';
 if(k==='ACABLE')p.specs='20 ft pair · 10 AWG tinned copper · 30 A · Solar connectors';
 if(/^C\d/.test(k))p.specs=k.slice(1)+' ft pair · 10 AWG · MC4-type connectors';
 if(/^G[27]-/.test(k))p.specs=(k.endsWith('NAVY')?'Navy':'White')+(k[1]==='2'?' · Flexfit · Embroidered T':' · Neoprene · Transcendent T');
 if(more[k])p.specs+=' · '+more[k];
 p.guide=note;
 p.facts=p.specs.split(/ · |; |\. (?=[A-Z])|, (?=\d+(?:\.\d+)? (?:lb|kg)|Vmp |Imp |Voc |Isc |IP68|folded |[0-9]+W)/).map(s=>s.trim().replace(/\.$/,'')).filter(Boolean);
 p.short=p.facts.slice(0,2).join(' · ');
 if(p.short.length>82)p.short=p.facts[0].split(', ').slice(0,2).join(', ');
 if(p.short.length>82)p.short=p.desc.split('.')[0];
}
})();
