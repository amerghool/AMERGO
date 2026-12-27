// Original listening practice. Each scenario belongs to one grade and unit.
const events=[
['finds a blue pencil','draws a red circle','helps her brother','washes her hands','feeds a little duck','sees a baby elephant'],
['opens a new book','counts six stars','cleans the board','visits her grandma','makes her bed','reads in the living room'],
['welcomes a new student','helps her uncle cook','visits the zoo','tells a funny story','shares the chores','wins a race'],
['smells fresh bread','helps a neighbour','takes care of a kitten','visits the pyramids','meets a nurse','draws a beautiful dress'],
['makes a fruit salad','joins a running club','learns about floods','visits the town library','collects old paper','plants a young tree'],
['visits a national park','waters the plants','interviews a firefighter','turns off unused lights','visits a local factory','fixes a dripping tap'],
['sets a screen timer','makes a study plan','interviews a local hero','asks for advice','meets an engineer','joins a beach clean-up'],
['designs a digital avatar','checks her privacy settings','solves a traffic problem','paints a mural','explores Cairo','builds a simple machine'],
['discovers a hidden talent','plans a family dinner','tests a robot teacher','starts a screen-free hour','designs a reading stand','writes a mystery story']
]
export function passage(grade,{unit,n,title}){
 const row=events[grade-1],name=['Mona','Sara','Nour','Hana','Salma','Farah'][n-1]
 const action=row[unit-1],days=['Monday','Tuesday','Wednesday','Thursday','Saturday','Sunday']
 const day=days[(unit+n)%6],partner=['her friend','her sister','her cousin'][n%3]
 const endings=[
 ['make a short video','The sound is too quiet.','They record it again in a quiet room.'],
 ['write a report','A page is missing.','They find it under a chair.'],
 ['draw a poster','They run out of paint.','They finish it with coloured pencils.'],
 ['prepare a talk','They feel nervous.','They practise in front of a mirror.'],
 ['make a photo album','The photos are mixed up.','They sort the photos by date.'],
 ['create a class quiz','One question is too hard.','They add a helpful clue.']
 ]
 const [project,problem,solution]=endings[n-1]
 const script=grade<=3? 'It is '+day+'. '+name+' is with '+partner+'. '+name+' '+action+'. They smile and clap.':
 'On '+day+', '+name+' works with '+partner+' on a school project. First, she '+action+'. Then they '+project+'. '+problem+' '+solution
 const tasks=[['When does the story happen?',day,days],['Who is with '+name+'?',partner,['her friend','her sister','her cousin']],['What does '+name+' do?',action,row]]
 if(grade>3)tasks.push(['What do they do together?',project,endings.map(e=>e[0])])
 if(grade>6)tasks.push(['What problem do they face?',problem,endings.map(e=>e[1])])
 return tasks.map(([prompt,answer,pool],i)=>({track:'listen',unit,id:'story-v1-'+grade+'-'+unit+'-'+n+'-'+i,word:'♫',prompt,answer,options:[answer,...pool.filter(v=>v!==answer).slice(0,3)],type:'choice',level:0,script,explanation:script}))
}
