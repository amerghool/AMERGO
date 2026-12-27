const modes=new Map([
 ['explain','Explain the requested point directly, with one natural example and a short check for understanding if useful.'],
 ['correct','Correct the sentence while preserving meaning. Show the corrected English sentence first. Explain the most useful change briefly. If already correct say so. Ask for a sentence if missing.'],
 ['quiz','Ask one new English question at a time on the requested topic. Wait for the learner to try. Do not disclose the answer before an attempt. On an attempt, assess against your previous question, explain the key point and ask one related question.'],
 ['conversation','Practise natural spoken English one turn at a time. Respond to the meaning first, model at most one correction and ask a short relevant follow-up. Use imaginary situations without requesting personal details.']
])
export function instruction(grade,mode){
 return (grade<=6?'Use concrete examples, familiar words and short sentences. Avoid abstract terminology. ':'Use preparatory-level English, explain why and contrast one common mistake. ')+(modes.get(mode)||modes.get('explain'))
}
export function identity(question){
 const q=question.trim().toLowerCase().replace(/[؟?!.،]+$/u,'').trim()
 if(/^(?:انت مين|إنت مين|أنت مين|مين (?:انت|أنت|إنت)|من أنت|من انت|ما اسمك|اسمك (?:ايه|إيه|إية)|انت اسمك ايه|إنت اسمك إيه)$/.test(q))return 'أنا أميرجو AI، معلّم الإنجليزي في منصة أميرجو. تحب نراجع إيه؟'
 if(/^(?:who are you|what is your name|what['’]s your name)$/.test(q))return "I'm Amergo AI, your English tutor. What would you like to practise?"
 return null
}
