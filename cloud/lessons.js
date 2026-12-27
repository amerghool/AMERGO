// Ministry student books, term 1. Numbers are PDF pages, not print folios.
// Story units have one dedicated entry.
const index={
7:[
'15 A Day in My Digital Life|17 How We Use Technology|19 Digital Devices|21 Story Time|23 An Email to a Friend|25 Team-Project Roundtable',
'29 My Learning Journey|31 Learning Challenges and Solutions|33 Benefits of Learning Together|35 Story Time|37 My Learning Plan|39 Team-Project Roundtable',
'43 An Egyptian Hero|45 Heroes and Role Models|47 A Great Egyptian Thinker – Dr. Gamal Hamdan|49 Story Time|51 A Hero Who Made a Difference – Dr. Mohamed Ghoniem|53 Team-Project Roundtable',
'61 Think Before You Choose|63 Decisions and Consequences|65 An Interview with an Athlete|67 Story Time|69 Asking for and Giving Advice|71 Team-Project Roundtable',
'75 Discover Your Future!|77 An Interview with a Scientist|79 My Plan for a Future Career|81 Story Time|83 My Dream Job!|85 Team-Project Roundtable',
'89 Being a Global Citizen|91 Global Citizen Talk|93 Ocean Circle|95 Story Time|97 Let’s Make a Difference|99 Team-Project Roundtable'],
8:[
'15 Meet Gen Alpha|17 Gen Alpha’s Digital Life|19 The Digital Bridge|21 Story Time|23 Let’s Talk|25 Expressing Identity Online',
'29 Protecting Your Privacy in the Digital Age|31 Staying Safe Online|33 Managing Your Online Data|35 Story Time|37 Let’s Talk|39 Digital Detectives',
'43 Overcoming Challenges|45 Advice for Facing Challenges|47 Facing Traffic Challenges|49 Story Time|51 Let’s Talk|53 The Power of Facing Challenges',
'61 A Journey Through Art!|62 Exploring Art: Listen Up!|64 An Article about an Artist|66 Story Time|68 Let’s Talk|70 My Performance Review',
'74 Have You Ever Explored the World?|76 A Tour around Cairo|78 Around the World in Four Amazing Places|80 Story Time|82 Let’s Talk|84 Come Explore with Us!',
'89 Making Your Ideas Happen|91 Inspiring Innovators|93 A Man of Impact|94 Story Time|96 Let’s Talk|98 A Biography about Ahmed Idris'],
9:[
'15 Beyond My Looks|17 Self-Discovery|19 The Mirror Moment|21 Story Time|23 Let’s Talk|25 This Is Me',
'29 Stay Connected|31 Communication, Challenges and Solutions|33 The Silent Dinner|35 Story Time|37 Let’s Talk|39 Staying Close',
'43 Artificial Intelligence|45 AI Technology|47 A Robot Teacher|49 Story Time|51 Let’s Talk|53 Smart Robots',
'61 Screen Time|63 Egypt’s Smart Future|65 Balancing Screen Time|66 Story Time|68 Let’s Talk|70 Small Change',
'74 Think Like a Designer|76 Draw It, Build It|78 See through Their Eyes|79 Story Time|81 Let’s Talk|83 Try, Learn, and Improve',
'87 The Power of Stories|89 The Story That Helped Me|91 Elements of a Story|93 Story Time|95 Let’s Talk|97 My Own Story'],
// PRIMARY
4:[
'8 What Are the Five Senses?|11 Healthy Habits|14 Goha’s Great Meal|18 Writing – Sequence Words|20 Think and Create',
'24 Helping the Community|27 Community Problems and Solutions|30 Egypt – My Culture|34 Writing – A Diary Entry|36 Think and Create',
'40 Let’s Meet the Animals!|43 Taking Care of Animals|46 The Old Lion and the Fox|50 Writing – A Research Report|54 Think and Create',
'62 Places in Egypt|65 My City|68 The World of Big Numbers|70 Writing – A Blog|74 Think and Create',
'80 Different Jobs|83 Jobs I Love!|86 The Last House|90 Writing|92 Think and Create','96 The Hundred Dresses'],
6:[
'8 A Day in Egypt|10 Ras Mohamed National Park|14 Around Egypt|16 A Day in My School|18 Think and Create',
'21 Caring for Plants|24 How’s the Weather in Your City?|27 The Wonderful Nile River|31 Unforgettable Trip to Wadi El Rayan|34 Think and Create',
'37 Jobs That Help the Community|40 Let’s Help Our Community|42 The Proud Rose|46 A Biography of an Egyptian Hero|48 Think and Create',
'55 Egypt: Past and Present|58 Let’s Use Energy Wisely!|62 Gifts from under the Ground|65 Man-Made Resources|67 Think and Create',
'70 A Trip Through Time|73 A Dream Comes True|76 The Bundle of Sticks|79 Egypt Goes Green|81 Think and Create','86 The Water Savers'],
1:['8 Greetings|13 Phonics|17 Around My Classroom|21 Phonics','26 In the Garden|30 Phonics|34 Shapes and Colors|38 Phonics','43 Who’s in My Family?|47 Phonics|52 Numbers from 1 to 5|56 Phonics','66 Head to Toe|70 Phonics|75 My 5 Senses|79 Phonics','85 Welcome to the Farm|89 Phonics|94 Numbers from 6 to 10|98 Phonics','104 Welcome to the Jungle|108 Phonics|113 My Pets|117 Phonics'],
2:['6 Classroom Greetings|8 Around the Classroom|11 Our Classroom Objects|14 Let’s Write Together!','18 Colors and Shapes|21 Shapes and Colors Around Us|24 Numbers and Counting|27 Let’s Count Together','32 Classroom Actions|35 Let’s Talk about Class Routines|39 All About Our Classroom|41 Writing About Our Class','50 My Family|53 All About Me|57 My Life at Home|60 Me and My Family','65 Inside My Home|69 What’s in My Home?|71 My Favorite Room|74 Actions at Home','83 My Home|86 Let’s Talk About Our Home!|88 Where Things Are in My Home!|90 I Can Read and Write About My Home!'],
3:['6 Greetings and Introductions|10 Classroom Rules|13 Describing People|19 Daily Routines','28 Meet My Family|32 Family Traditions and Celebrations|36 My Family Helps Me Grow|39 Jobs in My Family','44 Places Around Me|50 Egypt’s Landmarks|55 Map It Out|58 A School Trip to the Zoo','68 How We Feel|74 A Helping Hand|78 A Big Win','83 Teamwork & Chores|87 Teamwork at School|91 Teamwork in Sports|94 I Help My Community!','100 My Goal, My Dream|104 A Day to Remember|108 I Did It!|110 Helping Others Succeed'],
5:['8 Life Along the Nile|11 Food in the Hot Desert|13 The Giving Tree|17 Let’s Make a Recipe!|20 Think and Create','26 Sports for Better Health|28 My Habits: Then and Now|31 Heart and Blood|34 Life Savers in Action|37 Think and Create','42 Weather Wonders and Warnings|45 Extreme Weather in Ancient Egypt|48 The Two Frogs|52 Writing|54 Think and Create','62 Places in Our Community|65 Egyptian Villages|68 Multiply It with Words!|70 The New Administrative Capital|74 Think and Create','78 The Gifts of Nature|81 Metals and Minerals in Our World|84 Just Watch!|87 Who Am I?|89 Think and Create','93 The Talking Earth'],
}
export function lessons(g,u){
 return (index[g]?.[u-1]?.split('|')||[]).map((row,i)=>{
 const [page,...words]=row.split(' ')
 return {n:i+1,page:Number(page),title:words.join(' ')||'Lesson '+(i+1),unit:u}
 })
}
