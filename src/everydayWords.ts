type EverydayWord = {
  image: number;
  en: { name: string; clue: string; sentence: string };
  ar: { name: string; clue: string; sentence: string };
};

export const EVERYDAY_WORDS = {
  home: [
    { image: require('../assets/images/everyday/door.jpg'), en: { name: 'Door', clue: 'I open and close so you can go into a room.', sentence: 'Please close the door' }, ar: { name: 'باب', clue: 'أفتح وأغلق لكي تدخل الغرفة.', sentence: 'أغلق الباب من فضلك' } },
    { image: require('../assets/images/everyday/chair.jpg'), en: { name: 'Chair', clue: 'I have a back and a seat for one person.', sentence: 'Sit on the chair' }, ar: { name: 'كرسي', clue: 'لي ظهر ومقعد لشخص واحد.', sentence: 'اجلس على الكرسي' } },
    { image: require('../assets/images/everyday/bed.jpg'), en: { name: 'Bed', clue: 'You lie on me when it is time to sleep.', sentence: 'I sleep in my bed' }, ar: { name: 'سرير', clue: 'تستلقي علي عندما يحين وقت النوم.', sentence: 'أنام في سريري' } },
    { image: require('../assets/images/everyday/spoon.jpg'), en: { name: 'Spoon', clue: 'My little bowl helps you eat soup.', sentence: 'I eat soup with a spoon' }, ar: { name: 'ملعقة', clue: 'يساعدك تجويفي الصغير على تناول الحساء.', sentence: 'آكل الحساء بالملعقة' } },
    { image: require('../assets/images/everyday/soap.jpg'), en: { name: 'Soap', clue: 'I make bubbles when you wash your hands.', sentence: 'Wash your hands with soap' }, ar: { name: 'صابون', clue: 'أكوّن فقاعات عندما تغسل يديك.', sentence: 'اغسل يديك بالصابون' } },
    { image: require('../assets/images/everyday/basket.jpg'), en: { name: 'Basket', clue: 'Put your clothes inside me before they go in the wash.', sentence: 'Put the socks in the basket' }, ar: { name: 'سلة', clue: 'ضع الملابس داخلي قبل غسلها.', sentence: 'ضع الجوارب في السلة' } },
    { image: require('../assets/images/everyday/toothbrush.jpg'), en: { name: 'Toothbrush', clue: 'My little bristles help you clean your teeth.', sentence: 'I use my toothbrush after breakfast' }, ar: { name: 'فرشاة أسنان', clue: 'تساعدك شعيراتي الصغيرة على تنظيف أسنانك.', sentence: 'أستخدم فرشاة أسناني بعد الإفطار' } },
    { image: require('../assets/images/everyday/lamp.jpg'), en: { name: 'Lamp', clue: 'I light up a room when it gets dark.', sentence: 'Turn on the lamp before reading' }, ar: { name: 'مصباح', clue: 'أضيء الغرفة عندما يحل الظلام.', sentence: 'شغّل المصباح قبل القراءة' } },
  ],
  classroom: [
    { image: require('../assets/images/everyday/books.jpg'), en: { name: 'Books', clue: 'We have pages with stories to read.', sentence: 'I read books at school' }, ar: { name: 'كتب', clue: 'لنا صفحات فيها قصص تقرؤها.', sentence: 'أقرأ الكتب في المدرسة' } },
    { image: require('../assets/images/everyday/pencil.jpg'), en: { name: 'Pencil', clue: 'I make marks you can rub out.', sentence: 'I write with a pencil' }, ar: { name: 'قلم رصاص', clue: 'أترك علامات يمكنك محوها.', sentence: 'أكتب بقلم رصاص' } },
    { image: require('../assets/images/everyday/backpack.jpg'), en: { name: 'Backpack', clue: 'I carry your books on your back.', sentence: 'My books are in my backpack' }, ar: { name: 'حقيبة ظهر', clue: 'أحمل كتبك على ظهرك.', sentence: 'كتبي في حقيبة ظهري' } },
    { image: require('../assets/images/everyday/ruler.jpg'), en: { name: 'Ruler', clue: 'I help you measure and draw straight lines.', sentence: 'Use the ruler to measure' }, ar: { name: 'مسطرة', clue: 'أساعدك على القياس ورسم خطوط مستقيمة.', sentence: 'استخدم المسطرة للقياس' } },
    { image: require('../assets/images/everyday/scissors.jpg'), en: { name: 'Scissors', clue: 'Open and close my two blades to cut paper.', sentence: 'Cut the paper with scissors' }, ar: { name: 'مقص', clue: 'افتح شفرتيّ وأغلقهما لقص الورق.', sentence: 'قص الورقة بالمقص' } },
    { image: require('../assets/images/everyday/notebook.jpg'), en: { name: 'Notebook', clue: 'My blank pages are ready for your notes and drawings.', sentence: 'Draw a circle in your notebook' }, ar: { name: 'دفتر', clue: 'صفحاتي الفارغة جاهزة لملاحظاتك ورسوماتك.', sentence: 'ارسم دائرة في دفترك' } },
    { image: require('../assets/images/everyday/eraser.jpg'), en: { name: 'Eraser', clue: 'Rub me over a pencil mark to remove it.', sentence: 'Use the eraser to fix the mistake' }, ar: { name: 'ممحاة', clue: 'مررني فوق أثر قلم الرصاص لمَحْوه.', sentence: 'استخدم الممحاة لتصحيح الخطأ' } },
    { image: require('../assets/images/everyday/crayons.jpg'), en: { name: 'Crayons', clue: 'We are sticks of colored wax for drawing.', sentence: 'Color the picture with your crayons' }, ar: { name: 'ألوان شمعية', clue: 'نحن أقلام من شمع ملون تُستخدم في الرسم.', sentence: 'لون الصورة بألوانك الشمعية' } },
  ],
} satisfies Record<string, EverydayWord[]>;

export const EVERYDAY_LABELS = {
  en: {
    title: 'Home & classroom', note: 'Solve clues, build sentences and use words in real situations.', close: 'Back to Practise', reset: 'Change place', correctAnswer: 'Correct answer', homeDetail: 'Morning routines, meals and bedtime', classroomDetail: 'School supplies, art and working together', levelRange: '4 levels', home: 'At home', classroom: 'In the classroom',
    levels: ['Starter', 'Explorer', 'Sentence builder', 'Real-life challenge'],
    instructions: ['Match the word to its picture.', 'Read or listen to the clue. Pick the picture.', 'Arrange the words. Use the audio for help.', 'Read the situation, then choose what to say.'],
    next: 'Next word', levelUp: 'Next level', restart: 'Start again',
    correct: 'Well done!', levelPicker: 'Choose a level', browse: 'Explore the words', play: 'Start practising', retry: 'Try again', hear: 'Hear it',
  },
  ar: {
    title: 'البيت والصف', note: 'حل الألغاز، ورتب الجمل، واستخدم الكلمات في مواقف يومية.', close: 'العودة إلى التدريب', reset: 'غيّر المكان', correctAnswer: 'الإجابة الصحيحة', homeDetail: 'روتين الصباح والوجبات ووقت النوم', classroomDetail: 'الأدوات المدرسية والرسم والعمل معًا', levelRange: '٤ مستويات', home: 'في البيت', classroom: 'في الصف',
    levels: ['مبتدئ', 'مستكشف', 'ترتيب الجمل', 'تحدي المواقف'],
    instructions: ['طابق الكلمة مع صورتها.', 'اقرأ اللغز أو استمع إليه، ثم اختر الصورة.', 'رتب الكلمات. استمع للمساعدة.', 'اقرأ الموقف، ثم اختر ما ستقوله.'],
    next: 'الكلمة التالية', levelUp: 'المستوى التالي', restart: 'ابدأ من جديد',
    correct: 'أحسنت!', levelPicker: 'اختر مستوى', browse: 'استكشف الكلمات', play: 'ابدأ التدريب', retry: 'حاول مرة أخرى', hear: 'استمع',
  },
};

type Situation = { scene: string; responses: [string, string, string]; explanation: string };
export const EVERYDAY_SITUATIONS: Record<keyof typeof EVERYDAY_WORDS, { en: Situation; ar: Situation }[]> = {
  home: [
    {
      en: { scene: 'Your hands are sticky after breakfast. Your brother is standing by the sink. What could you ask him for?', responses: ['Could you pass me the soap?', 'Could you bring me the basket?', 'Could you close the door?'], explanation: 'Soap helps clean sticky hands, and “Could you” makes the request polite.' },
      ar: { scene: 'يداك لزجتان بعد الإفطار. أخوك يقف قرب المغسلة. ماذا تطلب منه؟', responses: ['هل تناولني الصابون من فضلك؟', 'هل تحضر لي السلة من فضلك؟', 'هل تغلق الباب من فضلك؟'], explanation: 'يساعد الصابون على تنظيف اليدين، وعبارة «من فضلك» تجعل الطلب مهذبًا.' },
    },
    {
      en: { scene: 'Your sister asks where to put her dirty socks. The laundry basket is beside the bed. What could you tell her?', responses: ['Put them in the basket beside the bed.', 'Put them under the bed.', 'Leave them on the chair.'], explanation: '“In the basket” tells her where to put the socks. “Beside the bed” helps her find the basket.' },
      ar: { scene: 'تسألك أختك أين تضع جواربها المتسخة. سلة الغسيل بجانب السرير. ماذا تقول لها؟', responses: ['ضعيها في السلة بجانب السرير.', 'ضعيها تحت السرير.', 'اتركيها على الكرسي.'], explanation: 'تخبرها عبارة «في السلة» أين تضع الجوارب، وتساعدها عبارة «بجانب السرير» على إيجاد السلة.' },
    },
    {
      en: { scene: 'A friend has a bowl of soup and a fork. The soup keeps slipping through the fork. What could you offer?', responses: ['Would you like a spoon for your soup?', 'Would you like a chair for your soup?', 'Would you like another fork?'], explanation: 'The bowl of a spoon holds liquid. A fork leaves gaps for it to run through.' },
      ar: { scene: 'لدى صديقك وعاء حساء وشوكة، لكن الحساء ينساب بين أسنان الشوكة. ماذا تعرض عليه؟', responses: ['هل تريد ملعقة للحساء؟', 'هل تريد كرسيًا للحساء؟', 'هل تريد شوكة أخرى؟'], explanation: 'يحمل تجويف الملعقة الحساء، بينما ينساب السائل بين أسنان الشوكة.' },
    },
    {
      en: { scene: 'The room is dark and you want to read before bed. Your dad is near the light switch. What could you ask?', responses: ['Could you turn on the lamp?', 'Could you put my book in the basket?', 'Could you turn off the lamp?'], explanation: 'Turning the lamp on makes the room bright enough to read. Turning it off would make the room darker.' },
      ar: { scene: 'الغرفة مظلمة وتريد أن تقرأ قبل النوم. والدك قرب مفتاح الضوء. ماذا يمكنك أن تطلب منه؟', responses: ['هل تشغّل المصباح من فضلك؟', 'هل تضع كتابي في السلة من فضلك؟', 'هل تطفئ المصباح من فضلك؟'], explanation: 'عند تشغيل المصباح تصبح الغرفة مضيئة للقراءة. إطفاؤه يجعل الغرفة أكثر ظلمة.' },
    },
    {
      en: { scene: 'After breakfast, Lina has toothpaste but cannot find what she needs to clean her teeth. What could she ask for?', responses: ['Where is my toothbrush?', 'Where is my spoon?', 'Where is my towel?'], explanation: 'A toothbrush has bristles that clean teeth. Toothpaste goes on the bristles.' },
      ar: { scene: 'بعد الإفطار، مع لينا معجون أسنان لكنها لا تجد الأداة التي تحتاج إليها لتنظيف أسنانها. ماذا يمكنها أن تسأل؟', responses: ['أين فرشاة أسناني؟', 'أين ملعقتي؟', 'أين منشَفتي؟'], explanation: 'لفرشاة الأسنان شعيرات تنظف الأسنان. نضع معجون الأسنان على الشعيرات.' },
    },
  ],
  classroom: [
    {
      en: { scene: 'You need to draw a straight line across a page, but your ruler is at home. What could you ask a classmate?', responses: ['May I borrow your ruler?', 'May I borrow your scissors?', 'May I read your notebook?'], explanation: 'A ruler guides your pencil in a straight line. “Borrow” means you plan to give it back.' },
      ar: { scene: 'تحتاج إلى رسم خط مستقيم على الصفحة، لكن مسطرتك في البيت. ماذا تطلب من زميلك؟', responses: ['هل يمكنني استعارة مسطرتك؟', 'هل يمكنني استعارة مقصك؟', 'هل يمكنني قراءة دفترك؟'], explanation: 'تساعدك المسطرة على رسم خط مستقيم. عندما تستعير شيئًا، تستخدمه ثم تعيده.' },
    },
    {
      en: { scene: 'The teacher asks everyone to cut out a paper circle. Your pencil and scissors are on the desk. What should you say to your partner?', responses: ['Let’s use the scissors to cut it out.', 'Let’s use the pencil to cut it out.', 'Let’s measure it and leave it on the page.'], explanation: 'A pencil can draw the circle. Scissors cut it out of the page.' },
      ar: { scene: 'طلبت المعلمة من الجميع قص دائرة ورقية. على الطاولة قلم رصاص ومقص. ماذا تقول لزميلك؟', responses: ['لنستخدم المقص لقص الدائرة.', 'لنستخدم قلم الرصاص لقص الدائرة.', 'لنقس الدائرة ونتركها على الورقة.'], explanation: 'يمكنك رسم الدائرة بقلم الرصاص، ثم قصها من الورقة بالمقص.' },
    },
    {
      en: { scene: 'Your classmate asks where your notebook is. It is inside your backpack, under a book. What is the clearest answer?', responses: ['It’s in my backpack, under a book.', 'It’s beside my backpack, on a book.', 'It’s on the desk, next to my pencil.'], explanation: '“In” names the container. “Under” explains where the notebook is inside it.' },
      ar: { scene: 'يسألك زميلك أين دفترك. الدفتر داخل حقيبتك، تحت كتاب. ما أوضح جواب؟', responses: ['إنه داخل حقيبتي، تحت كتاب.', 'إنه بجانب حقيبتي، فوق كتاب.', 'إنه على الطاولة بجوار قلمي.'], explanation: 'توضح كلمة «داخل» أن الدفتر موجود في الحقيبة، وتوضح كلمة «تحت» موضع الدفتر بالنسبة إلى الكتاب.' },
    },
    {
      en: { scene: 'You drew a triangle in pencil, but the teacher asked for a square. You want to use the same paper. What should you do first?', responses: ['Erase the triangle with an eraser.', 'Color the triangle with crayons.', 'Cut the triangle out with scissors.'], explanation: 'An eraser removes pencil marks so you can draw the square in the same place.' },
      ar: { scene: 'رسمت مثلثًا بقلم الرصاص، لكن المعلمة طلبت مربعًا. تريد استخدام الورقة نفسها. ماذا تفعل أولًا؟', responses: ['أمحو المثلث بالممحاة.', 'ألوّن المثلث بالألوان الشمعية.', 'أقص المثلث بالمقص.'], explanation: 'تمحو الممحاة آثار قلم الرصاص، فيمكنك رسم المربع في المكان نفسه.' },
    },
    {
      en: { scene: 'You have outlined a rainbow on paper. Your partner asks what you need next to make it bright. What could you say?', responses: ['Let’s choose crayons in different colors.', 'Let’s erase the whole rainbow.', 'Let’s put the paper in the backpack.'], explanation: 'Crayons add color to the outline. Different crayons give you different colors for the rainbow.' },
      ar: { scene: 'رسمت حدود قوس قزح على الورقة. يسألك زميلك عما تحتاج إليه الآن ليصبح زاهيًا. ماذا تقول؟', responses: ['لنختر أقلامًا شمعية بألوان مختلفة.', 'لنمحُ قوس قزح كله.', 'لنضع الورقة في حقيبة الظهر.'], explanation: 'تضيف الأقلام الشمعية لونًا إلى الرسم. باختيار أقلام مختلفة تستطيع تلوين قوس قزح بعدة ألوان.' },
    },
  ],
};
