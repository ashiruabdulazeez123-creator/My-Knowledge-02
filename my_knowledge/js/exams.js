/* Nigerian examinations: info, study checklists, practice questions. Always confirm details on the official website before you register. */
const EXAMS=[
 {id:'ncee',short:'Common Entrance',name:'National Common Entrance Examination (NCEE)',emoji:'🏫',color:'blue',
  who:'Primary 6 pupils who want a JSS 1 place in a Federal Government Unity College.',
  body:'National Examinations Council (NECO)',site:'neco.gov.ng',
  format:'Registration is online and candidates choose Unity Colleges from the geopolitical zones. Expect questions on mathematics, English and general or aptitude topics. The exact papers can change, so check the current NECO guide.',
  grading:'Placement depends on your score and the Federal Ministry of Education’s admission policy.',
  subjects:['Mathematics','English Language','General Paper'],
  tips:['Practise past questions with a timer.','Do some maths and English every day.','Read short passages and answer questions quickly.','Learn the 36 states and their capitals.']},
 {id:'bece',short:'BECE (JSS 3)',name:'Basic Education Certificate Examination (BECE)',emoji:'📘',color:'green',
  who:'JSS 3 students finishing junior secondary school.',
  body:'State examination boards, and NECO for federal schools. Check which one runs yours.',site:'neco.gov.ng',
  format:'Covers the junior secondary subjects, such as English Studies, Mathematics and Basic Science and Technology, plus the other subjects your school offers.',
  grading:'Passing lets a student move on to senior secondary school (SS 1).',
  subjects:['Mathematics','English Language','Civic Education'],
  tips:['Revise every JSS subject, not only the ones you like.','Use past questions from your state board.','Make a weekly timetable and stick to it.','Ask your teacher about topics you find hard.']},
 {id:'wassce',short:'WAEC (WASSCE)',name:'West African Senior School Certificate Examination (WASSCE)',emoji:'🎓',color:'purple',
  who:'SS 3 students and private candidates finishing senior secondary school.',
  body:'West African Examinations Council (WAEC)',site:'waecnigeria.org',
  format:'Candidates register for a minimum of 8 and a maximum of 9 subjects. WAEC lists English Language and General Mathematics as the compulsory core subjects, plus the other subjects you choose. WAEC has been moving towards computer-based testing.',
  grading:'Grades run from A1 (best) to F9. A1 to C6 are credit passes, and most universities ask for at least five credits including English Language and Mathematics.',
  subjects:['English Language','Mathematics','Biology','Chemistry','Physics','Economics','Government','Civic Education'],
  tips:['Study the syllabus topic by topic.','Practise past questions for every subject.','Fix weak points in English and Mathematics first.','Answer exactly the number of questions asked.']},
 {id:'neco',short:'NECO (SSCE)',name:'NECO Senior School Certificate Examination (SSCE)',emoji:'📝',color:'yellow',
  who:'SS 3 students and private candidates finishing senior secondary school.',
  body:'National Examinations Council (NECO)',site:'neco.gov.ng',
  format:'A senior secondary certificate that is widely accepted for admission. Candidates register for several subjects, and English Language and Mathematics are among the most important. Subject rules can change, so confirm them each year.',
  grading:'Graded A1 to F9, with A1 to C6 as credit passes.',
  subjects:['English Language','Mathematics','Biology','Chemistry','Physics','Economics','Government','Civic Education'],
  tips:['Use the NECO syllabus as your checklist.','Time yourself on past questions.','Read every question twice before answering.','Revise in short daily sessions instead of one long night.']},
 {id:'nabteb',short:'NABTEB',name:'NABTEB Examinations',emoji:'🛠️',color:'peach',
  who:'Students of technical and business schools and colleges.',
  body:'National Business and Technical Examinations Board (NABTEB)',site:'nabteb.gov.ng',
  format:'Assesses technical and business subjects together with general subjects such as English and Mathematics. Check the NABTEB website for the current certificates and subject list.',
  grading:'Results are issued as grades. Check NABTEB for the current grading and how institutions accept it.',
  subjects:['English Language','Mathematics','Economics'],
  tips:['Practise the practical parts of your trade subject.','Do not neglect English and Mathematics.','Keep notes from your workshop and class work.','Use past questions to learn the question style.']},
 {id:'jamb',short:'JAMB (UTME)',name:'Unified Tertiary Matriculation Examination (UTME)',emoji:'🏛️',color:'blue',
  who:'Candidates seeking admission into universities, polytechnics and colleges of education.',
  body:'Joint Admissions and Matriculation Board (JAMB)',site:'jamb.gov.ng',
  format:'A computer-based test of four subjects: Use of English plus three subjects that match your course. Use of English has 60 questions, and each of the other subjects has 40.',
  grading:'Scored out of 400, with each subject scaled to 100. The score is valid for one year. Calculators and other electronic devices are not allowed in the hall.',
  subjects:['English Language','Mathematics','Biology','Chemistry','Physics','Economics','Government'],
  tips:['Check the JAMB brochure for the subjects your course needs.','Practise on a computer so the CBT format feels familiar.','Give extra time to Use of English, because it has the most questions.','Combine JAMB revision with WAEC or NECO revision, since the syllabuses overlap.']}
];
const SYLLABUS={
 'English Language':['Comprehension passages','Summary writing','Essays, letters and speeches','Lexis and structure (grammar, idioms)','Oral English (vowels, consonants, stress)','Register and figures of speech'],
 'Mathematics':['Number and numeration','Algebra (equations and inequalities)','Geometry and mensuration','Trigonometry','Statistics and probability','Introductory calculus'],
 'Biology':['Cell biology','Nutrition and transport','Reproduction and genetics','Ecology and environment','Evolution','Health and disease'],
 'Chemistry':['Atomic structure and bonding','Acids, bases and salts','Chemical reactions and energy','Electrochemistry','Organic chemistry','Metals and non-metals'],
 'Physics':['Motion and forces','Work, energy and power','Heat','Waves and light','Electricity and magnetism','Modern physics'],
 'Economics':['Basic concepts and scarcity','Demand and supply','Production and costs','Money and banking','International trade','Public finance'],
 'Government':['Concepts of government','Constitution and arms of government','Elections and political parties','Nigeria’s colonial and independence history','Federalism and local government','International organisations (UN, AU, ECOWAS)'],
 'Civic Education':['Citizenship and rights','Democracy and rule of law','Values (honesty, integrity)','Corruption and its effects','Civic duties','National symbols and unity'],
 'General Paper':['Quantitative aptitude','Verbal aptitude','Nigeria: states, capitals and symbols','General knowledge']
};
const EXAM_ROWS=[
['English Language','Choose the word that best completes: She is good ___ mathematics.',['in','at','on','with'],1,'We say “good at” a subject.'],
['English Language','Choose the correctly spelt word.',['Accomodation','Accommodation','Acommodation','Acomodation'],1,'Accommodation has double c and double m.'],
['English Language','Which word is closest in meaning to “benevolent”?',['Kind','Cruel','Lazy','Angry'],0,'Benevolent means kind and generous.'],
['English Language','“The wind whispered through the trees” is an example of…',['Personification','Simile','Irony','Pun'],0,'The wind is given a human action.'],
['English Language','Choose the correct sentence.',['Neither of the boys are here.','Neither of the boys is here.','Neither of the boys were here.','Neither of the boy is here.'],1,'“Neither” takes a singular verb.'],
['English Language','In the noun “PHO-to-graph”, the main stress falls on the…',['First syllable','Second syllable','Third syllable','Last two syllables'],0,'The noun photograph is stressed on its first syllable.'],
['Biology','Which organelle is the site of protein synthesis?',['Ribosome','Lysosome','Vacuole','Nucleus'],0,'Ribosomes build proteins.'],
['Biology','The process by which green plants make food is…',['Respiration','Photosynthesis','Digestion','Transpiration'],1,'Plants use light, water and carbon dioxide to make glucose.'],
['Biology','Which blood cells fight infection?',['Red blood cells','White blood cells','Platelets','Plasma'],1,'White blood cells protect the body from infection.'],
['Biology','The basic unit of heredity is the…',['Gene','Cell','Tissue','Organ'],0,'Genes carry hereditary information.'],
['Biology','Which of these spreads malaria?',['Female Anopheles mosquito','Housefly','Tsetse fly','Cockroach'],0,'The female Anopheles mosquito carries the malaria parasite.'],
['Biology','Loss of water vapour from the leaves of plants is called…',['Transpiration','Translocation','Osmosis','Guttation'],0,'Water vapour escapes mostly through the stomata.'],
['Chemistry','What is the atomic number of carbon?',['4','6','8','12'],1,'Carbon has 6 protons.'],
['Chemistry','Which gas is produced when zinc reacts with dilute hydrochloric acid?',['Oxygen','Hydrogen','Chlorine','Carbon dioxide'],1,'Metal + acid → salt + hydrogen.'],
['Chemistry','The pH of a strongly acidic solution is closest to…',['1','7','10','14'],0,'Low pH values mean strong acids.'],
['Chemistry','Which type of bond forms by sharing electrons?',['Ionic','Covalent','Metallic','Hydrogen'],1,'Covalent bonds are formed by shared electron pairs.'],
['Chemistry','What is the chemical formula of common table salt?',['NaCl','KCl','CaCO₃','NaOH'],0,'Table salt is sodium chloride.'],
['Chemistry','Which of these is a noble gas?',['Nitrogen','Argon','Oxygen','Chlorine'],1,'Argon is in Group 18.'],
['Physics','The SI unit of power is the…',['Joule','Watt','Newton','Pascal'],1,'Power is measured in watts.'],
['Physics','A car moving at constant velocity in a straight line has…',['Zero acceleration','Increasing acceleration','Decreasing speed','Zero velocity'],0,'Constant velocity means no acceleration.'],
['Physics','Which of these is a vector quantity?',['Speed','Mass','Velocity','Time'],2,'Velocity has both size and direction.'],
['Physics','Light travels fastest in…',['Water','Glass','A vacuum','Oil'],2,'Light is fastest in a vacuum.'],
['Physics','Pressure is calculated as…',['Force × area','Force ÷ area','Mass ÷ volume','Work ÷ time'],1,'Pressure = force ÷ area.'],
['Physics','Which mirror is used as a car’s rear-view mirror?',['Plane','Convex','Concave','Parabolic'],1,'Convex mirrors give a wider field of view.'],
['Economics','The basic economic problem is…',['Scarcity','Inflation','Unemployment','Taxation'],0,'Wants are unlimited but resources are limited.'],
['Economics','If the price of a good rises and the quantity demanded falls, this shows the…',['Law of demand','Law of supply','Law of diminishing returns','Law of comparative advantage'],0,'The law of demand links price and quantity demanded.'],
['Economics','Which of these is a factor of production?',['Land','Money','Profit','Tax'],0,'The factors are land, labour, capital and enterprise.'],
['Economics','A sustained general rise in prices is called…',['Inflation','Deflation','Devaluation','Stagflation'],0,'This is inflation.'],
['Economics','Which institution is Nigeria’s central bank?',['CBN','NNPC','FIRS','NDIC'],0,'CBN is the Central Bank of Nigeria.'],
['Economics','Opportunity cost is…',['The next best alternative given up','The price paid','The total cost of production','The profit made'],0,'It is what you give up when you make a choice.'],
['Government','Nigeria practises which system of government?',['Federal','Unitary','Confederal','Monarchy'],0,'Nigeria is a federation.'],
['Government','The constitution of a country is…',['Its supreme law','A bill','An executive order','A court opinion'],0,'It is the highest law of the land.'],
['Government','Separation of powers divides government into…',['Legislature, executive and judiciary','Federal, state and local','Army, police and civil service','Senate, party and press'],0,'The three arms check one another.'],
['Government','Which body conducts general elections in Nigeria?',['INEC','NJC','CCB','NBC'],0,'INEC is the Independent National Electoral Commission.'],
['Government','The upper chamber of Nigeria’s National Assembly is the…',['Senate','House of Representatives','Council of State','Federal Executive Council'],0,'The National Assembly has the Senate and the House of Representatives.'],
['Government','The rule of law means…',['Everyone is subject to the law','Rulers are above the law','Only citizens obey the law','Laws never change'],0,'No one is above the law.'],
['Civic Education','Which of these is a duty of a citizen?',['Paying taxes','Avoiding the law','Damaging public property','Ignoring elections'],0,'Citizens have a duty to pay their taxes.'],
['Civic Education','Which of these is a fundamental human right?',['Right to life','Right to cheat','Right to ignore laws','Right to harm others'],0,'The right to life is protected by the constitution.'],
['Civic Education','Democracy is government…',['Of the people, by the people, for the people','By the military','By one family','By foreign powers'],0,'This is the classic description of democracy.'],
['Civic Education','Nigeria’s national motto is…',['Unity and Faith, Peace and Progress','Peace and Unity','Faith and Freedom','Strength in Diversity'],0,'“Unity and Faith, Peace and Progress”.'],
['Civic Education','Which of these is an example of corruption?',['Taking a bribe','Paying school fees','Voting','Helping a neighbour'],0,'Taking a bribe is corruption.'],
['Civic Education','The minimum voting age in Nigeria is…',['18','16','21','25'],0,'A Nigerian citizen can vote from age 18.'],
['General Paper','What is the capital city of Nigeria?',['Lagos','Abuja','Kano','Ibadan'],1,'Abuja is the capital.'],
['General Paper','How many states does Nigeria have?',['30','34','36','38'],2,'Nigeria has 36 states and the Federal Capital Territory.'],
['General Paper','Which colour is on Nigeria’s flag?',['Green','Blue','Red','Yellow'],0,'The flag is green, white, green.'],
['General Paper','Which of these is a primary colour?',['Green','Blue','Orange','Purple'],1,'The primary colours are red, blue and yellow.'],
['General Paper','Which is the longest river in Nigeria?',['River Niger','River Benue','Kaduna River','Ogun River'],0,'The Niger is Nigeria’s longest river.']
];
const EXAM_Q=EXAM_ROWS.map((r,i)=>({id:'xq'+i,level:'Exam Prep',subject:r[0],q:r[1],options:r[2],answer:r[3],explanation:r[4]}));
/* More exam types */
EXAMS.push(
 {id:'waecgce',short:'WAEC GCE',name:'WAEC GCE (Private Candidates)',emoji:'📅',color:'green',who:'Private candidates who want to write or rewrite WASSCE subjects, often in the second series of the year.',body:'West African Examinations Council (WAEC)',site:'waecnigeria.org',format:'Uses the same kind of subjects and syllabuses as the school-based WASSCE, but for candidates outside regular school. Check the WAEC website for registration windows, subject rules and centres.',grading:'Graded A1 to F9, with A1 to C6 as credit passes.',subjects:['English Language','Mathematics','Biology','Chemistry','Physics','Economics','Government','Civic Education'],tips:['Register early and confirm your centre.','Use the WAEC syllabus as a checklist.','Practise past questions by subject and year.','Plan revision around your weakest subjects.']},
 {id:'necogce',short:'NECO GCE',name:'NECO General Certificate in Education (GCE)',emoji:'🗓️',color:'yellow',who:'Private candidates and others who want to sit or resit senior secondary subjects.',body:'National Examinations Council (NECO)',site:'neco.gov.ng',format:'Held for external candidates, usually in the second half of the year, with senior secondary subjects. Confirm dates and subject rules on the NECO website.',grading:'Graded A1 to F9, with A1 to C6 as credit passes.',subjects:['English Language','Mathematics','Biology','Chemistry','Physics','Economics','Government','Civic Education'],tips:['Check the registration timetable early.','Practise with timed past questions.','Revise the syllabus topic by topic.','Keep a notebook of mistakes to review.']},
 {id:'postutme',short:'Post-UTME',name:'Post-UTME / University Screening',emoji:'🎯',color:'purple',who:'Candidates who have written UTME and chosen a particular institution.',body:'The institution you applied to',site:'',format:'Some institutions have used their own screening tests or reviews of results after UTME. Admission policy changes from time to time, so confirm with JAMB and your institution before you prepare.',grading:'Each institution sets its own rules and cut-off marks.',subjects:['English Language','Mathematics','General Paper'],tips:['Confirm the current policy with your institution.','Revise the subjects of your course.','Practise general knowledge and aptitude questions.','Watch out for fake admission websites.']},
 {id:'jupeb',short:'JUPEB / IJMB',name:'Pre-degree programmes (JUPEB and IJMB)',emoji:'🧭',color:'peach',who:'Students who want an alternative route into university after secondary school.',body:'Joint Universities Preliminary Examinations Board (JUPEB) and Interim Joint Matriculation Board (IJMB)',site:'',format:'These programmes prepare students for university admission through a period of study and examinations. Subjects and entry requirements differ by programme, so check with an approved centre.',grading:'Check the board or your centre for the current grading.',subjects:['English Language','Mathematics','Biology','Chemistry','Physics','Economics','Government'],tips:['Choose an approved centre.','Pick subjects that match your university course.','Keep up with weekly revision.','Practise with past questions for each subject.']}
);
(function(){const o=['ncee','bece','wassce','waecgce','neco','necogce','nabteb','jamb','postutme','jupeb'];EXAMS.sort((a,b)=>o.indexOf(a.id)-o.indexOf(b.id))})();

Object.assign(SYLLABUS,{
 'Literature in English':['Prose (novels and short stories)','Drama (plays)','Poetry','Literary terms and devices','African literature','Reading set texts closely'],
 'History':['Pre-colonial Nigerian states','Trade and contact with Europe','Colonial rule and amalgamation','Nationalism and independence','Military rule and the Republics','Africa and the world (UN, AU, ECOWAS)'],
 'Commerce':['Trade: home and foreign','Aids to trade (banking, insurance, advertising)','Transport and warehousing','Business organisations','Documents of trade','Money and the stock exchange'],
 'Accounting':['Double-entry book-keeping','Books of original entry','Ledger and trial balance','Final accounts','Cash book and bank reconciliation','Depreciation and adjustments'],
 'Basic Science':['Living things and cells','Matter and its properties','Energy and forces','The human body','The environment','Simple machines and measurement']});
const SENIOR=['English Language','Mathematics','Biology','Chemistry','Physics','Literature in English','Government','History','Civic Education','Economics','Commerce','Accounting'];
EXAMS.forEach(e=>{
 if(e.id==='ncee'){e.level='Elementary School';e.subjects=['English Language','Mathematics','Basic Science']}
 else if(e.id==='bece'){e.level='Middle School';e.subjects=['English Language','Mathematics','Basic Science']}
 else if(e.id==='postutme')e.subjects=['English Language','Mathematics'];
 else e.subjects=SENIOR;
});
