'use strict';
// Each five-operation chapter has an authored route. Digits select lane diagrams, letters set mission rules.
const campaign=[
['Wrong Number','Old Quarter','23:47','I10 S25 D38 R41 H63',
 'Colonel Elias Ward retired six years ago. Tonight his daughter Lena, a sound editor, called from the back of a moving van. She got out three words before the line went dead. “Dad. Count backwards.”',
 'Trace her phone|Cut the alley lights|Break the signal jammer|Open the witness shelter|Restore the emergency line',
 'Ward|She used to say that when she was afraid of thunder. Count back from the lightning.',
 'Witness|Black vans. White rook on the doors. The girl left something in the gutter.',
 'Lena|Three. Two. One. Hear that, Dad? A tram bell. Find the bell.'],
['The Bell Line','Tram District','00:16','D34 I52 S71 H06 K42',
 'The last tram ran eleven years ago. Its bell now hangs outside a shelter on Ninth. A private army called the Rook took over that block after the ceasefire.',
 'Disable surveillance|Search the ticket booth|Open the service tunnel|Copy the shelter cameras|Stop the Rook lieutenant',
 'Ward|That bell was our dinner call when we lived over the station.',
 'Witness|She was making a documentary. She wanted our side of the evacuation.',
 'Ward|The man in this photograph buried my friends. I gave the speech at his funeral.'],
['Dead Letter','Civic Archive','00:52','I65 R23 B47 D90 S18',
 'Major Silas Vale was my second in command. His signature is on thirty death certificates, including his own. Lena came here to find out why.',
 'Read the duty ledger|Release the archivist|Breach the sealed stacks|Wreck the shredders|Isolate the records vault',
 'Archivist|Your daughter paid me in coffee. Best deal I ever made.',
 'Ward|Thirty names. Every one of them still drawing a salary.',
 'Archivist|Find the woman who drove the van. Calls herself Finch.'],
['Borrowed Eyes','West Exchange','01:27','S54 H12 I37 R85 D68',
 'Finch left a radio in my old locker. She knows which side of my jacket I keep the key in. I open the channel anyway.',
 'Divert the switchboard|Patch the wire|Recover a dispatch tape|Unlock the freight lift|Destroy the tracking array',
 'Finch|I drove, Colonel. I did not know who was in the back until she started singing.',
 'Ward|What was she singing?',
 'Finch|The same song you used to sing to us in the field hospital.'],
['The Quiet Block','Tenement Row','02:04','R80 B59 S40 K29 I76',
 'Rook is clearing the witnesses off the street. Lena put their addresses on a paper map. Somebody has drawn a small circle around our old apartment.',
 'Release the tenants|Blast the road lock|Kill the alarm circuit|Intercept the collector|Search the map case',
 'Finch|I counted nine families still inside. Give them a way out.',
 'Ward|That mark on the map is a microphone. Lena hid a recorder.',
 'Lena|If you found this, he took the bait. Do not trade him the original.'],
['Ferry at Four','River Crossing','03:31','H86 D13 I04 B72 K56',
 'A tug leaves for Northwater at four. Vale has booked every seat and put Captain Ross, my former driver, in charge of the crossing.',
 'Call the ferry|Drop the floodlights|Steal the passenger roll|Blow the chain lock|Defeat Captain Ross',
 'Ross|You should have stayed retired, sir.',
 'Ward|I see her name. Passenger seventeen. She is alive.',
 'Finch|Board now. By sunrise the whole harbor will know your face.'],
['Saltwater','Northwater Docks','05:55','I36 D48 S27 R60 H91',
 'The ferry arrives empty. In the hold I find a child’s red cassette player, the one Lena took apart on her ninth birthday. The battery compartment is warm.',
 'Read the cargo seal|Disable dock radar|Open the dry dock|Free the deck crew|Recover the ship radio',
 'Lena|I can hear a crane. Once every twelve seconds. There is water under the floor.',
 'Finch|That is the floating clinic. Rook uses it to move people.',
 'Ward|I brought her that cassette player from this very port. I thought she threw it away.'],
['Twelve Seconds','Gantry Field','06:12','S31 H57 B02 I89 K74',
 'The orange cranes move in twelve-second cycles. One is lifting a room with a hospital bed still bolted to the floor.',
 'Override the cranes|Hold the hoist control|Breach the clinic|Read the transfer order|Intercept the crane chief',
 'Finch|A doctor just called for a pressure dressing. We are close.',
 'Ward|Blood on the sheet. No patient.',
 'Doctor|She broke a window to get a boy out. The blood is mine.'],
['Paper Boats','Customs Basin','06:39','R24 I58 D17 H93 S62',
 'Every patient was given a number. The boy folds his into a paper boat. Inside it, in Lena’s handwriting, is the frequency of a military inquiry I testified at.',
 'Release the patients|Find the case number|Silence the antenna|Tune the inquiry channel|Open the bonded yard',
 'Lena|What did you tell them, Dad? About the bridge?',
 'Ward|That the last convoy was clear when I gave the order.',
 'Lena|Listen to the left channel. Someone cut eleven seconds out of your copy.'],
['Eleven Seconds','Fuel Terminal','07:03','B73 D01 K64 S35 I92',
 'Vale sold a passage out of the city, then sent a second convoy onto a bridge scheduled for demolition. My order covered his tracks. Lena found the unedited recording.',
 'Breach the weigh station|Destroy the pumps|Stop the disposal team leader|Disable the incinerator|Retrieve the master reel',
 'Ward|Those are school buses. I can hear the children.',
 'Finch|I was on the last one. We got off before the bridge went.',
 'Ward|All these years you let me visit an empty grave.'],
['Open Channel','Radio Pier','07:31','D15 R43 H68 I30 B84',
 'Vale offers a trade. One original recording for one daughter. Finch says the pier is wired for a public confession. I take a blank reel and a live microphone.',
 'Disable the scramblers|Open the press room|Broadcast the confession|Copy the return signal|Breach the pier gates',
 'Ward|My name is Elias Ward. I ordered the bridge destroyed. Here is everything I failed to ask.',
 'Vale|Very moving. But the girl has gone uphill.',
 'Finch|Keep him talking. I have the coordinates of his uplink.'],
['Breaker Yard','Ship Graveyard','08:20','S97 B46 I21 D70 K53',
 'The only road north starts inside a scrapyard. A Rook armored detail guards a freight truck bound for the old mountain observatory.',
 'Free the truck|Break the yard barricade|Read the mountain pass|Disable the gun relays|Defeat the yard commander',
 'Finch|That truck has two seats. I will drive.',
 'Ward|She kept the second half of the tape somewhere he could never search.',
 'Lena|Dad, remember how we sent music through the heating pipes?'],
['Whiteout','Kestrel Pass','14:09','I79 H26 D50 S14 R83',
 'Snow buries the road. A voice comes through the buried water pipes in bursts of three taps. Lena is sending us the call signs of her guards.',
 'Check the pressure log|Listen at the water main|Disable the weather mast|Power the heaters|Open the rescue station',
 'Ward|Three taps for yes. Two for no. I am here, kid.',
 'Finch|I have the roster. Half these guards have never seen Vale.',
 'Lena|North ridge. Blue door. They move me when the siren sounds.'],
['Thin Air','North Ridge','15:02','D61 B39 S28 K95 H07',
 'The siren has a manual backup in the relay yard. If we can control it, we can make Vale move Lena before his escort arrives.',
 'Cut the siren cables|Breach the relay fence|Fake the evacuation|Stop the escort leader|Hold the blue door',
 'Finch|The guards are turning back. Someone changed the route.',
 'Vale|I taught you to use a diversion, Colonel.',
 'Ward|And I taught you to check who is listening.'],
['Ghost Battalion','Barracks Nine','15:44','R19 S87 I45 H32 D06',
 'Behind the door are the soldiers I thought I buried. Some joined Rook willingly. The others have spent six years working off a debt for their own rescue.',
 'Open the barracks|Unlock the infirmary|Find the debt ledger|Transmit the names|Destroy the detention controls',
 'Soldier|He said you took the money. He said you knew.',
 'Ward|Tell them to take the south road. Nobody owes me a thing.',
 'Finch|Lena just sent a picture. That is the observatory mirror behind her.'],
['Blind Star','Observatory','16:11','B51 D78 H20 R49 I36',
 'The mirror points into the valley. Lena has been flashing a message in sunlight to a weather station across the border. The other half of the tape is already out.',
 'Blast the lower lock|Shatter the targeting dishes|Align the mirror|Free the weather crew|Recover the reply',
 'Lena|I am done hiding the truth. I need you to get me home.',
 'Ward|I should have listened when you asked about the bridge.',
 'Lena|Start by listening now. Vale is heading for the cable car.'],
['No Exchange','Summit Prison','16:35','S09 I67 B42 K81 F53',
 'The cells are empty except for a single room below the cable station. Vale has locked the release mechanism to his personal transmitter.',
 'Cut the perimeter power|Locate the transmitter|Breach the command yard|Confront Silas Vale|Find Lena and open her cell',
 'Vale|You can have your reputation or your daughter. Your choice.',
 'Ward|You are six hours late. I already told them everything.',
 'Lena|You look terrible, Dad. Here, give me the radio. I know a way down.'],
['The Long Way Home','Cable Station','17:08','E72 E16 E58 E03 E94',
 'Lena can operate the escape tram from five local controls. Keep her close and draw the patrols away. On the other side of the valley a public inquiry is waiting for us both.',
 'Guide Lena to the power room|Reach the brake relay|Restore the tram cable|Reach the ticket hall|Board the last tram together',
 'Lena|Stay close. I know what these switches do, but I need time to work.',
 'Ward|When we get back, I am going to testify again. Will you come?',
 'Lena|Only if you let me finish the interview this time. Start at the beginning, Dad.']
];
// Three rows per belt, north to south. # structure, T truck, c crate, o fuel, + supply, p patrol.
const belts=[
['.c..o..p.','.#.p.##..','...c...+.'],
['.p.##..c.','.#....o..','...T.p.#.'],
['.##...p..','..o.T..#.','.+.p.c...'],
['...T..#..','.c..p..o.','..#..#..p'],
['..p.c....','.#..o.T..','...##..+.'],
['..T...#p.','.p..#..o.','..c..c...'],
['....#.c..','.p#...#..','..o.p..T.'],
['.o..c..p.','..##..c..','.p...T.+.'],
['..#.T..c.','.p..o.#..','..c...p..'],
['.p..c..#.','..T...p..','.+..##.o.']
];
function route(ch,step){
 const entry=campaign[ch],code=entry[3].split(' ')[step],type=code[0],a=+code[1],b=+code[2];
 const flip=s=>[...s].reverse().join('');
 const rows=[...belts[b],...belts[(a+b+step)%10].map(flip),...belts[a]].map(s=>ch%2?flip(s):s);
 return {ch,step,type,rows,region:Math.floor(ch/6),name:entry[0],area:entry[1],time:entry[2],goal:entry[5].split('|')[step],line:entry[6+Math.floor(step/2)],side:a%2?1:-1}
}
const weapons=[
 {name:'AR-36  /  CARBINE',mag:30,res:150,delay:.102,damage:34,reload:1.75,zoom:45,spread:.017},
 {name:'S9  /  SUPPRESSED',mag:14,res:84,delay:.23,damage:53,reload:1.35,zoom:49,spread:.011},
 {name:'M12  /  BREACHER',mag:7,res:49,delay:.77,damage:23,reload:2.1,zoom:54,spread:.063},
 {name:'VX  /  MARKSMAN',mag:8,res:48,delay:.84,damage:123,reload:2.25,zoom:18,spread:.004},
 {name:'MK-8  /  SUPPORT',mag:65,res:195,delay:.074,damage:30,reload:3.05,zoom:48,spread:.022}
];

// Separate objective choreography from the collision map. Each entry is one planned set of waypoints.
const itineraries=[
 [[-15,15],[15,-5],[-10,-15]], [[20,5],[-10,-10]], [[-10,15],[0,0],[20,-10]],
 [[0,10],[-20,0],[10,-15]], [[-15,5],[15,-15]], [[10,10],[-20,5],[10,-10]],
 [[-20,15],[15,5],[-20,-10]], [[10,10],[-15,-10]], [[-5,10],[20,-5],[5,-15]],
 [[20,10],[-15,-5],[15,-15]], [[-10,10],[10,-5]], [[-20,10],[5,0],[-15,-10]]
];
function waypoints(m){
 const plan=itineraries[(m.ch*7+m.step*5)%itineraries.length];
 const count=({D:3,I:3,R:3,K:1,F:2,E:2,H:2,S:2,B:2})[m.type];
 const free=[];
 m.rows.forEach((s,j)=>[...s].forEach((a,i)=>{if(a==='.')free.push({x:i*5-20,z:j*5-20})}));
 const points=[];
 for(let i=0;i<count;i++){
 const [px,pz]=i===count-1&&count===2?plan.at(-1):plan[i]||[0,-20];
 const rank=p=>Math.hypot(p.x-px*m.side,p.z-pz)+(points.some(t=>Math.hypot(p.x-t.x,p.z-t.z)<10)?100:0);
 free.sort((a,b)=>rank(a)-rank(b));points.push(free.shift())
 }
 return points
}
const archives=[
 'A half-recorded birthday message. Lena asks if you still count the space between thunder and lightning.',
 'An old ticket with a bell scratched into the paper. On the back, the first name on the list of missing soldiers.',
 'A payroll photo shows Vale twelve days after the funeral. He is wearing your regimental tie.',
 'A medical bracelet identifies Finch as the last patient transported out of the field hospital.',
 'Nine apartment keys hang from one ring. The smallest has been carefully labeled “home”.',
 'Ross kept every letter his brother sent while he was away. The final envelope is empty.',
 'A repair receipt for a red cassette player, paid for every year since Lena turned nine.',
 'The boy from the clinic drew a line between two cranes. Underneath he wrote “the long way out”.',
 'Two magnetic tape boxes share a serial number. Only one has been opened.',
 'A bridge toll receipt is stamped eleven seconds after the final convoy was declared clear.',
 'A journalist wrote down your first broadcast. The margins are full of names.',
 'The truck log records the same trip sixty times. Nobody signed for the return cargo.',
 'Finch has crossed her own name off the casualty list.',
 'The blue door was painted by a volunteer rescue crew. The paint beneath it is hospital green.',
 'A soldiers’ petition asks for their families to be told the truth. All thirty signatures are there.',
 'A reply from the valley reads “Copy received. No further transmission required.”',
 'A notebook lists every sound Lena used to keep track of the hours. Your footsteps are the final entry.',
 'A tram ticket for two. Lena has already marked the date of the hearing on the back.'
];
