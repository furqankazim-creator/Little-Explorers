export type Item = {
  cat: string;
  emoji: string;
  name: string;
  tag: string;
  about: string;
  facts: string[][];
  story: string;
};
export const ITEMS: Item[] = [
  {
    cat: "animals",
    emoji: "🦁",
    name: "Lion",
    tag: "A big cat that lives in a pride",
    about:
      "A lion is a big, strong cat with golden fur. Many male lions have a mane around their heads. Lions live together in a family group called a pride.",
    facts: [
      ["🏠", "Lives in: Grasslands of Africa, called the savanna."],
      ["🍽️", "Eats: Meat — lions are hunters."],
      ["⭐", "Fun fact: A lion's roar is so loud you can hear it 8 km away!"],
    ],
    story:
      "Leo the lion cub tried to roar, but only a tiny squeak came out. He walked through the savanna beside his pride and listened to his father call. Leo took a deep breath and tried again with a brave little rumble. His family gathered around him, and Leo knew even a small voice belonged in the pride.",
  },
  {
    cat: "animals",
    emoji: "🐘",
    name: "Elephant",
    tag: "The biggest land animal",
    about:
      "Elephants are the largest living land animals. It has a long nose called a trunk, big ears, and two white tusks. Elephants are gentle and very clever.",
    facts: [
      ["🏠", "Lives in: Forests and grasslands in Africa and Asia."],
      ["🍽️", "Eats: Grass, leaves and fruit — lots of it every day!"],
      [
        "⭐",
        "Fun fact: An elephant uses its trunk to drink, eat and even say hello.",
      ],
    ],
    story:
      "Ella the elephant found a muddy path on the way to the waterhole. A little calf stopped beside her, unsure where to step. Ella gently touched him with her trunk and led him along the firm edge. At the waterhole, they splashed themselves with water and cooled down together.",
  },
  {
    cat: "animals",
    emoji: "🦓",
    name: "Zebra",
    tag: "The stripy horse",
    about:
      "A zebra looks like a horse wearing black-and-white pyjamas. Every zebra has different stripes, just like your fingerprints are different from everyone else's.",
    facts: [
      ["🏠", "Lives in: Grasslands of Africa, in big groups."],
      ["🍽️", "Eats: Grass and leaves."],
      ["⭐", "Fun fact: Zebras sleep standing up!"],
    ],
    story:
      "Zuri the zebra was playing beside her herd when she noticed stripes everywhere. She looked carefully for the familiar pattern on her mother. There it was, beside a patch of tall grass! Zuri trotted back and brushed against her mother before they grazed together.",
  },
  {
    cat: "animals",
    emoji: "🐳",
    name: "Whale",
    tag: "The giant of the ocean",
    about:
      "The blue whale is the largest known animal. Other whales come in many sizes. It lives in the sea but it is not a fish. It comes up to breathe air through a hole on its head.",
    facts: [
      ["🏠", "Lives in: Deep oceans all around the world."],
      ["🍽️", "Eats: Different whales eat different foods, including krill or fish."],
      ["⭐", "Fun fact: Whales breathe air even though they live in water."],
    ],
    story:
      "A young whale heard a long, low song travelling through the sea. She followed her mother through the blue water, listening all the way. They rose to the surface for a breath, then dived beneath a glittering shoal of fish. The little whale answered with a sound of her own, joining the ocean song.",
  },
  {
    cat: "animals",
    emoji: "🐶",
    name: "Dog",
    tag: "Our best friend",
    about:
      "A dog is a friendly pet that loves people. Dogs bark, wag their tails when they are happy, and love to run, play and go for walks with their family.",
    facts: [
      [
        "🎨",
        "Colour: Brown, black, white or golden — dogs come in many colours.",
      ],
      ["🏠", "Lives in: Our homes, as part of the family."],
      [
        "⭐",
        "Fun fact: A dog's nose is super strong — it can smell things we cannot smell at all!",
      ],
    ],
    story:
      "Buddy the dog brought his red ball to the garden, ready to play. The ball rolled behind a flowerpot, and he tilted his head in surprise. He sniffed around the pot until he found it tucked beside a leaf. Buddy carried it back with his tail wagging, ready for another throw.",
  },
  {
    cat: "animals",
    emoji: "🐱",
    name: "Cat",
    tag: "Soft, purring pet",
    about:
      "A cat is a small, soft pet with whiskers and a long tail. Cats love to sleep in sunny spots, chase toy mice, and they make a happy purring sound when you pet them.",
    facts: [
      ["🎨", "Colour: Black, white, orange, grey or stripy."],
      ["🏠", "Lives in: Our homes, curled up somewhere cosy."],
      ["⭐", "Fun fact: Cats sleep for most of the day — up to 16 hours!"],
    ],
    story:
      "Mimi the cat spotted a patch of sunshine on the floor. Just as she curled up, a toy mouse rolled past her paws. She pounced, nudged it under a chair, and carefully fished it out again. After her little adventure, Mimi returned to the sunshine and purred herself to sleep.",
  },
  {
    cat: "animals",
    emoji: "🐮",
    name: "Cow",
    tag: "Gives us milk",
    about:
      'A cow is a big, gentle farm animal. Cows eat grass all day, say "moo", and give us the milk we drink and use to make cheese and yogurt.',
    facts: [
      ["🎨", "Colour: Black and white, brown, or all white."],
      ["🏠", "Lives in: Farms and green fields."],
      [
        "⭐",
        "Fun fact: A cow's tummy has four parts to help it eat lots of grass!",
      ],
    ],
    story:
      "Daisy the cow followed the farmer into a fresh green field. Her calf stayed close while she tore mouthfuls of grass with her tongue. When the afternoon grew warm, they rested beneath a shady tree. Daisy chewed calmly, and her calf settled beside her to listen to the birds.",
  },
  {
    cat: "animals",
    emoji: "🐵",
    name: "Monkey",
    tag: "Cheeky tree climber",
    about:
      "A monkey is a clever, playful animal with a long tail. Monkeys climb trees, swing from branch to branch, and love to eat bananas and other fruits.",
    facts: [
      ["🎨", "Colour: Brown or grey fur with a pink or tan face."],
      ["🏠", "Lives in: Jungles and forests in warm countries."],
      [
        "⭐",
        "Fun fact: Some monkeys use their tails like an extra hand to hold branches!",
      ],
    ],
    story:
      "Milo the monkey spotted ripe fruit on a nearby branch. He reached for it, but the branch was too far away. Milo climbed along a thicker branch until he could safely pick the fruit. Back beside his family, he settled down to enjoy his tasty discovery.",
  },
  {
    cat: "animals",
    emoji: "🐧",
    name: "Penguin",
    tag: "The bird that swims",
    about:
      "A penguin is a bird that cannot fly, but it is a super swimmer! Penguins waddle on the ice, slide on their tummies, and dive into cold seas to catch fish.",
    facts: [
      [
        "🎨",
        "Colour: Black and white, like a little suit, with an orange beak.",
      ],
      [
        "🏠",
        "Lives in: Cold, icy places near the South Pole, and some cool coasts.",
      ],
      [
        "⭐",
        "Fun fact: In emperor penguins, dads keep the egg warm on their feet.",
      ],
    ],
    story:
      "Pip the penguin waddled to the edge of the ice with his friends. In the water, his awkward little steps became swift, smooth swimming. He darted after fish and turned neatly beneath the waves. When Pip climbed back onto the ice, he shook off the water and waddled proudly home.",
  },
  {
    cat: "animals",
    emoji: "🐰",
    name: "Rabbit",
    tag: "Long ears, big hops",
    about:
      "A rabbit is a small, soft animal with very long ears and strong back legs for hopping. Rabbits wiggle their noses and eat grasses and leafy plants.",
    facts: [
      ["🎨", "Colour: White, grey, brown or black, with soft fur."],
      ["🏠", "Lives in: Burrows under the ground, and in gardens and farms."],
      [
        "⭐",
        "Fun fact: A rabbit's long ears can turn to listen in different directions!",
      ],
    ],
    story:
      "Ruby the rabbit heard a rustle while nibbling grass near her burrow. Her long ears turned towards the sound, and she paused to listen. A little bird hopped out from beneath a leaf. Ruby twitched her nose, took one more nibble, and hopped back to her cosy underground home.",
  },
  {
    cat: "animals",
    emoji: "🦆",
    name: "Duck",
    tag: "Quack, splash, swim",
    about:
      'A duck is a bird that loves water. Ducks swim in ponds, say "quack quack", and have special feathers that keep them dry even when they dive.',
    facts: [
      ["🎨", "Colour: White, brown, or green and yellow for boy ducks."],
      ["🏠", "Lives in: Ponds, lakes and rivers."],
      ["⭐", "Fun fact: Ducks sleep with one eye open to watch for danger!"],
    ],
    story:
      "Dot the duck led her ducklings towards a quiet pond. The smallest duckling hesitated at the edge, watching the water ripple. Dot paddled close and quacked softly until the little one stepped in. Soon the whole family floated together, leaving tiny ripples behind them.",
  },
  {
    cat: "animals",
    emoji: "🦒",
    name: "Giraffe",
    tag: "The tallest animal",
    about:
      "A giraffe is the tallest animal on Earth. Its long neck helps it reach leaves high in tall trees.",
    facts: [
      ["🏠", "Lives in: Grasslands of Africa."],
      ["🍽️", "Eats: Leaves from tall acacia trees."],
      ["⭐", "Fun fact: A giraffe uses its long tongue to pull leaves from branches."],
    ],
    story:
      "Gemma the giraffe noticed fresh leaves high in an acacia tree. She stretched her long neck and curled her tongue around a leafy twig. A younger giraffe watched from beside her, then tried a lower branch. Together they enjoyed a leafy lunch beneath the wide African sky.",
  },
  {
    cat: "fruits",
    emoji: "🍎",
    name: "Apple",
    tag: "Crunchy and sweet",
    about:
      "An apple is a round fruit that grows on trees. Apples can be red, green or yellow. When you bite one, it makes a happy crunch sound!",
    facts: [
      ["🎨", "Colour: Red, green or yellow, with white inside."],
      ["😋", "Taste: Sweet and crunchy."],
      ["💪", "Look closely: An apple has a core with seeds inside."],
    ],
    story:
      "Asha spotted a ripe red apple hanging low in the orchard. With the gardener beside her, she gently twisted it free from the branch. At home, she washed it and asked a grown-up to cut it into slices. Each crunchy bite reminded her of the tree that had grown her snack.",
  },
  {
    cat: "fruits",
    emoji: "🍌",
    name: "Banana",
    tag: "The smiley fruit",
    about:
      "A banana is a long, curved fruit with a yellow peel you open with your fingers — no knife needed! It is soft and sweet inside, and monkeys love bananas too.",
    facts: [
      ["🎨", "Colour: Yellow when it is ripe and ready to eat."],
      ["😋", "Taste: Soft, sweet and creamy."],
      ["💪", "Look closely: Peel back the skin to find the soft fruit."],
    ],
    story:
      "Ben packed a banana for his trip to the playground. After climbing and running, he sat in the shade to rest. He peeled back the yellow skin and found the soft fruit tucked inside. Ben put the peel in the bin and enjoyed his snack before heading home.",
  },
  {
    cat: "fruits",
    emoji: "🥭",
    name: "Mango",
    tag: "The king of fruits",
    about:
      "A mango is called the king of fruits because it is so juicy and sweet. It has smooth skin, golden-yellow flesh, and one big seed in the middle.",
    facts: [
      ["🎨", "Colour: Green, yellow and orange."],
      ["😋", "Taste: Very sweet and juicy."],
      ["💪", "Look closely: A mango has one large seed in the middle."],
    ],
    story:
      "The mango tree in Nani’s garden finally had ripe fruit. Nani chose a fragrant mango and helped Maya wash and cut it. Bright golden pieces filled a little bowl, and juice dripped onto Maya’s fingers. She saved a piece for her brother so he could taste the summer harvest too.",
  },
  {
    cat: "fruits",
    emoji: "🍊",
    name: "Orange",
    tag: "Full of sunshine juice",
    about:
      "An orange is a round fruit with thick, bumpy skin you peel off. Inside are juicy slices that burst in your mouth. Orange juice is made from oranges!",
    facts: [
      ["🎨", "Colour: Bright orange — just like its name!"],
      ["😋", "Taste: Sweet and a little bit tangy."],
      ["💪", "Look closely: The fruit separates into juicy segments."],
    ],
    story:
      "Omar brought an orange to the picnic and wondered how to share it. His sister helped him peel away the bright skin. Inside were neat little segments, ready to separate. Everyone took a juicy piece, and Omar was pleased that one fruit could become a snack to share.",
  },
  {
    cat: "fruits",
    emoji: "🍓",
    name: "Strawberry",
    tag: "Little red hearts",
    about:
      "A strawberry is a small, red fruit shaped a little like a heart. It has tiny seeds on the outside and a green leafy hat on top.",
    facts: [
      ["🎨", "Colour: Bright red with a green top."],
      ["😋", "Taste: Sweet with a tiny bit of sour."],
      ["💪", "Look closely: Tiny seed-like dots cover the outside."],
    ],
    story:
      "Sara searched beneath the leaves in the strawberry patch. She left the pale berries to ripen and picked a bright red one with the gardener. After washing it, she noticed the tiny seeds dotted across its surface. Her little basket soon held enough ripe strawberries for the family’s afternoon snack.",
  },
  {
    cat: "fruits",
    emoji: "🍇",
    name: "Grapes",
    tag: "Tiny juicy balls",
    about:
      "Grapes grow in big bunches on vines, like a bunch of tiny juicy balls. They can be green, red or purple, and some have little seeds inside.",
    facts: [
      ["🎨", "Colour: Green, red or purple."],
      ["😋", "Taste: Sweet and juicy — they pop in your mouth!"],
      ["💪", "Good to know: Ask a grown-up to prepare grapes in suitable small pieces."],
    ],
    story:
      "Grace visited a vineyard and saw bunches of grapes hanging from vines. A grower showed her how the bunches were carefully picked and placed in baskets. Back at the picnic table, a grown-up washed some grapes and cut them into small pieces. Grace enjoyed the juicy fruit while looking out over the rows of vines.",
  },
  {
    cat: "fruits",
    emoji: "🍉",
    name: "Watermelon",
    tag: "Big, red and juicy",
    about:
      "A watermelon is a very big, round fruit with hard green skin. Inside it is bright red, sweet and full of juice, with little black seeds. It is perfect on a hot day!",
    facts: [
      ["🎨", "Colour: Green stripes outside, red inside."],
      ["😋", "Taste: Sweet, juicy and full of water."],
      [
        "💪",
        "Look closely: Watermelon has a thick rind around its juicy flesh.",
      ],
    ],
    story:
      "On a warm afternoon, Wali helped carry a watermelon to the kitchen table. A grown-up cut through its thick green rind to reveal the pink flesh inside. Wali arranged the juicy pieces on a plate for his family. They sat in the shade, sharing the cool fruit after their garden games.",
  },
  {
    cat: "fruits",
    emoji: "🍍",
    name: "Pineapple",
    tag: "Spiky crown fruit",
    about:
      "A pineapple is a big fruit with spiky skin and a crown of leaves on top. Inside it is golden yellow, sweet and juicy, with a little bit of tang.",
    facts: [
      ["🎨", "Colour: Brown and gold skin, bright yellow inside."],
      ["😋", "Taste: Sweet, juicy and a little tangy."],
      [
        "💪",
        "Look closely: A pineapple has a crown of leaves on top.",
      ],
    ],
    story:
      "Pia wondered how a prickly pineapple could become a snack. Her dad showed her its leafy crown and rough outer skin before carefully cutting it away. Inside was golden fruit with a sweet, tangy smell. Pia put the pieces into a fruit salad and proudly carried it to the table.",
  },
  {
    cat: "fruits",
    emoji: "🍈",
    name: "Papaya",
    tag: "Soft orange fruit",
    about:
      "A papaya is a long fruit that grows on a tall, thin tree. When it is ripe it is soft and orange inside, sweet and gentle, with lots of small black seeds in the middle.",
    facts: [
      ["🎨", "Colour: Green, then yellow-orange when ripe; orange inside."],
      ["😋", "Taste: Soft, sweet and mild."],
      [
        "💪",
        "Look closely: Dark seeds sit in the centre of a papaya.",
      ],
    ],
    story:
      "At the market, Pari chose a ripe papaya with her mother. At home, her mother cut it open and revealed orange flesh around a pocket of dark seeds. They scooped out the seeds and cut the soft fruit into pieces. Pari added the pieces to breakfast, making her bowl bright and colourful.",
  },
  {
    cat: "fruits",
    emoji: "🍋",
    name: "Lemon",
    tag: "Sour sunshine fruit",
    about:
      "A lemon is a bright yellow fruit with a sour taste that makes your mouth pucker! We squeeze lemons into drinks and food to make them fresh and tangy.",
    facts: [
      ["🎨", "Colour: Bright yellow."],
      ["😋", "Taste: Very sour and tangy!"],
      ["💪", "Try describing it: Lemon tastes sour."],
    ],
    story:
      "Lina wanted to make a cool drink for the family picnic. A grown-up cut a lemon, and Lina squeezed its juice into a jug of water. She tasted a little and puckered her lips at the sour flavour. With a little sweetness and a good stir, her lemon drink was ready to share.",
  },
  {
    cat: "veggies",
    emoji: "🥕",
    name: "Carrot",
    tag: "Crunchy orange sticks",
    about:
      "A carrot is a long vegetable that grows under the ground. It has green leaves on top and a crunchy orange root that we eat. Its leaves grow above the soil.",
    facts: [
      ["🎨", "Colour: Mostly orange — some are purple or yellow!"],
      ["😋", "Taste: Sweet and crunchy."],
      [
        "💪",
        "Look closely: The part we eat is a root.",
      ],
    ],
    story:
      "Cara saw feathery green leaves poking out of the garden soil. With the gardener’s help, she loosened the earth and pulled up an orange carrot. She was surprised to find that the part she ate had been growing underground. After washing it, a grown-up sliced it for the family’s soup.",
  },
  {
    cat: "veggies",
    emoji: "🥦",
    name: "Broccoli",
    tag: "Little green trees",
    about:
      "Broccoli looks like a tiny green tree! It grows on a thick stem and has lots of little green buds on top. You can eat it cooked or crunchy and raw.",
    facts: [
      ["🎨", "Colour: Deep green."],
      ["😋", "Taste: Mild and a little earthy."],
      ["💪", "Look closely: The branching florets look like tiny trees."],
    ],
    story:
      "Bilal thought the broccoli on the chopping board looked like a tiny tree. His dad separated its green florets and added them to a steamer. Bilal watched the florets soften, then helped arrange them beside rice on his plate. His tiny forest had become part of a warm, colourful dinner.",
  },
  {
    cat: "veggies",
    emoji: "🍅",
    name: "Tomato",
    tag: "Red and juicy",
    about:
      "A tomato is a round, red vegetable that is juicy inside — even though it is really a fruit! Tomatoes grow on vines and are used in salads, sauces and ketchup.",
    facts: [
      ["🎨", "Colour: Red, yellow or orange."],
      ["😋", "Taste: Juicy, sweet and a little tangy."],
      ["💪", "Look closely: Tomatoes have seeds inside."],
    ],
    story:
      "Tara checked the tomato plant on her balcony every morning. One small green tomato slowly turned bright red in the sunshine. When it was ripe, she picked it with her mother and washed it carefully. They chopped it into a salad, and Tara proudly pointed out the part she had helped grow.",
  },
  {
    cat: "veggies",
    emoji: "🥔",
    name: "Potato",
    tag: "Grows under the ground",
    about:
      "A potato grows hidden under the soil. It has brown skin and is white or yellow inside. We cook potatoes to make fries, mashed potato and yummy curries.",
    facts: [
      ["🎨", "Colour: Brown skin, white or yellow inside."],
      ["😋", "Taste: Soft and mild when cooked."],
      ["💪", "Good to know: We cook potatoes before eating them."],
    ],
    story:
      "Poppy helped dig beside the potato plant after its leaves had faded. Under the soil, she discovered several potatoes hiding together. She brushed off the loose earth while her grandfather filled their basket. In the kitchen, he washed and cooked them into soft mash for dinner.",
  },
  {
    cat: "veggies",
    emoji: "🌽",
    name: "Corn",
    tag: "Rows of golden kernels",
    about:
      "Corn grows tall on a big plant. The part we eat is called a cob, covered in neat rows of yellow kernels — like little golden teeth!",
    facts: [
      ["🎨", "Colour: Bright yellow kernels with green leaves."],
      ["😋", "Taste: Sweet and buttery when cooked."],
      ["💪", "Look closely: The kernels grow in rows on a cob."],
    ],
    story:
      "At the farm, Cora peeled back the green husk of an ear of corn. Fine silk threads hid rows of yellow kernels underneath. A grown-up cooked the corn until it was ready to eat. Cora smiled as she spotted the same neat rows on her plate that she had uncovered at the farm.",
  },
  {
    cat: "veggies",
    emoji: "🎃",
    name: "Pumpkin",
    tag: "The big orange round one",
    about:
      "A pumpkin is a very big, round vegetable with thick orange skin and lots of seeds inside. Pumpkins grow on vines that spread along the ground.",
    facts: [
      ["🎨", "Colour: Orange, with green stem on top."],
      ["😋", "Taste: Soft, sweet and warm in soups."],
      ["💪", "Look closely: A pumpkin has many seeds inside."],
    ],
    story:
      "A little pumpkin grew beneath broad leaves in the vegetable patch. Each week, Pavel measured it with a piece of string and noticed it getting bigger. At harvest time, a grown-up cut it open to show the seeds inside. The family roasted some pumpkin and made a warm orange soup with the rest.",
  },
  {
    cat: "veggies",
    emoji: "🥒",
    name: "Cucumber",
    tag: "Cool and crunchy",
    about:
      "A cucumber is a long, green vegetable that is cool and crunchy inside. It is full of water, so it feels fresh on a hot day. We eat cucumbers in salads and sandwiches.",
    facts: [
      ["🎨", "Colour: Dark green skin, pale green inside."],
      ["😋", "Taste: Cool, mild and crunchy."],
      ["💪", "Look closely: The inside is paler than the green skin."],
    ],
    story:
      "Cleo nearly missed the green cucumber tucked behind the vine’s leaves. The gardener helped her pick it without pulling on the plant. In the kitchen, they washed it and cut it into cool, crisp slices. Cleo placed the slices beside tomatoes to make a fresh garden salad.",
  },
  {
    cat: "veggies",
    emoji: "🧅",
    name: "Onion",
    tag: "Layers and layers",
    about:
      "An onion is a round vegetable that grows under the ground. It has lots of thin layers inside, like a ball wrapped again and again. Onions make food taste yummy — but they can make your eyes water!",
    facts: [
      ["🎨", "Colour: Brown, white, red or purple skin."],
      ["😋", "Taste: Strong raw, sweet and soft when cooked."],
      ["💪", "Look closely: Onion layers wrap around each other."],
    ],
    story:
      "Ollie watched his dad peel the dry outer skin from an onion. Beneath it were smooth layers wrapped neatly around one another. Dad chopped the onion while Ollie stood back, then cooked it gently in a pan. Its strong smell softened as it became the beginning of their vegetable soup.",
  },
  {
    cat: "veggies",
    emoji: "🫛",
    name: "Peas",
    tag: "Tiny green balls in a pod",
    about:
      "Peas are tiny round green balls that grow inside a long pod, like babies in a sleeping bag! You pop the pod open and the peas roll out. They are sweet and fun to eat.",
    facts: [
      ["🎨", "Colour: Bright green."],
      ["😋", "Taste: Sweet and soft."],
      ["💪", "Look closely: The pod protects a row of little peas."],
    ],
    story:
      "Priya opened a pea pod from the garden with her grandmother. A row of little green peas sat inside like beads in a case. She tipped them into a bowl and counted them before opening the next pod. Soon there were enough peas to cook and stir into the family’s rice.",
  },
  {
    cat: "veggies",
    emoji: "🥬",
    name: "Spinach",
    tag: "Leafy green power",
    about:
      "Spinach is a vegetable made of big, dark green leaves. It grows in gardens close to the ground. We wash its leaves before preparing them.",
    facts: [
      ["🎨", "Colour: Deep, dark green leaves."],
      ["😋", "Taste: Mild, soft and a little earthy when cooked."],
      [
        "💪",
        "Look closely: A big pile of spinach becomes smaller when cooked.",
      ],
    ],
    story:
      "Sami watered the spinach patch and watched its green leaves grow. When the leaves were ready, he helped pick a small basketful. His mother washed them carefully and stirred them into a warm pan. The big pile of leaves became soft spinach, ready to serve with their lunch.",
  },
  {
    cat: "foods",
    emoji: "🍞",
    name: "Bread",
    tag: "Soft slices for sandwiches",
    about:
      "Bread is made from flour, water and yeast, then baked in a hot oven. It puffs up and turns golden. We eat bread as toast, sandwiches and with soup.",
    facts: [
      ["🏭", "Made from: Wheat flour, baked in an oven."],
      ["😋", "Taste: Soft inside with a golden crust."],
      ["💡", "Good to know: Brown bread has extra fibre to help your tummy."],
    ],
    story:
      "Bella watched the baker knead a soft ball of bread dough. He covered it and waited while the dough slowly rose. After baking, a golden loaf emerged with a warm, wonderful smell. Once it had cooled, Bella helped set out slices for the family’s sandwiches.",
  },
  {
    cat: "foods",
    emoji: "🧀",
    name: "Cheese",
    tag: "Made from milk",
    about:
      "Cheese is made from milk. It can be soft or hard, and yellow, white or orange. Cheese melts into stretchy strings on pizza — yum!",
    facts: [
      ["🏭", "Made from: Cow, goat or buffalo milk."],
      ["😋", "Taste: Salty, creamy and sometimes a little sharp."],
      ["💪", "Good to know: Some cheeses melt when warmed."],
    ],
    story:
      "Charlie was helping make lunch when he noticed a block of cheese in the fridge. A grown-up grated some and sprinkled it over a slice of bread. Under the grill, the little shreds softened and melted together. Charlie waited for the toast to cool before enjoying his warm, cheesy lunch.",
  },
  {
    cat: "foods",
    emoji: "🥚",
    name: "Egg",
    tag: "From hens, full of protein",
    about:
      "An egg comes from a hen. It has a shell on the outside, clear white in the middle, and a round yellow yolk in the centre. We can boil, fry or scramble eggs.",
    facts: [
      ["🏭", "Comes from: Hens on a farm."],
      ["😋", "Taste: Mild, soft and creamy."],
      ["💪", "Good to know: A grown-up cooks eggs before serving them."],
    ],
    story:
      "Emma collected an egg with the farmer and carried it carefully to the kitchen. A grown-up cracked it into a bowl, revealing the yellow yolk and slippery white. Emma whisked while the grown-up prepared the pan. Soon the egg became soft scrambled eggs, ready for breakfast beside a slice of toast.",
  },
  {
    cat: "foods",
    emoji: "🥛",
    name: "Milk",
    tag: "A glass of strength",
    about:
      "Milk is a white drink that comes from cows, buffaloes and goats. Milk is also used to make foods such as cheese and yogurt.",
    facts: [
      ["🏭", "Comes from: Cows, buffaloes and goats."],
      ["😋", "Taste: Creamy and a little sweet."],
      ["💪", "Good to know: Follow the storage instructions on the carton."],
    ],
    story:
      "Mina visited a dairy farm and watched the cows being cared for. The farmer explained how milk is collected, cooled, and prepared safely for shops. At home, Mina found a carton of milk waiting in the fridge. She poured some into her cereal and remembered the long journey from farm to breakfast table.",
  },
  {
    cat: "foods",
    emoji: "🍚",
    name: "Rice",
    tag: "Tiny grains, big meals",
    about:
      "Rice is made of thousands of tiny grains that grow in wet fields called paddies. When we cook rice in water it becomes soft and fluffy.",
    facts: [
      ["🏭", "Grows in: Wet rice fields in warm countries."],
      ["😋", "Taste: Soft, fluffy and mild."],
      ["💪", "Look closely: Dry rice grains become soft when cooked in water."],
    ],
    story:
      "Rafi measured dry rice into a bowl and helped rinse it. A grown-up added water and put the pot on the stove. As it cooked, the hard little grains became soft and fluffy. Rafi helped serve the rice beside vegetables, amazed by how different it looked from the dry grains.",
  },
  {
    cat: "foods",
    emoji: "🍯",
    name: "Honey",
    tag: "Sweet gift from bees",
    about:
      "Honey is a thick, golden, sticky food made by bees from flower nectar. Bees store it in a honeycomb made of lots of little six-sided rooms.",
    facts: [
      ["🏭", "Made by: Bees, from flower nectar."],
      ["😋", "Taste: Very sweet and smooth."],
      [
        "💡",
        "Look closely: Honey is stored in wax cells in the hive.",
      ],
    ],
    story:
      "Hana watched a bee visit flowers in the garden. Her grandfather explained that bees collect nectar and use it to make honey in their hive. At snack time, he drizzled a little honey over his toast. Hana looked back at the flowers and imagined the busy journey behind that golden spoonful.",
  },
  {
    cat: "foods",
    emoji: "🍕",
    name: "Pizza",
    tag: "Cheesy round treat",
    about:
      "Pizza is a round, flat bread baked with tomato sauce and melted cheese on top. We can add vegetables, chicken and other yummy toppings. Everyone shares the slices!",
    facts: [
      [
        "🏭",
        "Made from: Bread dough, tomato sauce and cheese, baked in a hot oven.",
      ],
      ["😋", "Taste: Warm, cheesy and savoury."],
      [
        "💡",
        "Good to know: Pizza first became famous in a country called Italy.",
      ],
    ],
    story:
      "Pia and her dad stretched pizza dough into a round base. She spread tomato sauce and arranged colourful vegetable toppings over the cheese. Dad baked it until the crust was ready and the cheese had melted. Once it had cooled a little, they cut slices and shared the pizza they had made together.",
  },
  {
    cat: "foods",
    emoji: "🍝",
    name: "Pasta",
    tag: "Twirly noodles",
    about:
      "Pasta is made from flour and water, shaped into twirls, tubes and long noodles called spaghetti. We cook it in hot water until it is soft, then mix it with sauce.",
    facts: [
      ["🏭", "Made from: Wheat flour and water (sometimes egg too)."],
      ["😋", "Taste: Soft and mild — the sauce gives it flavour."],
      ["💪", "Look closely: Pasta comes in tubes, spirals and many other shapes."],
    ],
    story:
      "Paolo could not decide between pasta tubes and spirals for dinner. He chose spirals because he liked their curly shapes. A grown-up boiled them until tender, then helped him stir in tomato sauce. Paolo noticed how the sauce tucked into every twist as he carried his bowl to the table.",
  },
  {
    cat: "foods",
    emoji: "🥣",
    name: "Yogurt",
    tag: "Creamy and cool",
    about:
      "Yogurt is made from milk, and it is thick, creamy and a little tangy. We eat it with a spoon, sometimes with fruit and honey on top. It is cool and smooth.",
    facts: [
      ["🏭", "Made from: Milk, with good tiny helpers that make it thick."],
      ["😋", "Taste: Creamy, cool and a little tangy."],
      ["💪", "Good to know: Keep yogurt according to its storage instructions."],
    ],
    story:
      "Yara opened a tub of plain yogurt for her afternoon snack. She spooned the thick, creamy yogurt into a bowl and added washed strawberry pieces. A gentle stir made pink swirls through the white yogurt. Yara saved a few berries for the top and admired the snack she had made.",
  },
  {
    cat: "foods",
    emoji: "🧈",
    name: "Butter",
    tag: "Golden and melty",
    about:
      "Butter is a soft, golden food made from cream, which comes from milk. Butter melts on warm toast and makes cakes, parathas and vegetables taste extra yummy.",
    facts: [
      ["🏭", "Made from: Cream from cow or buffalo milk."],
      ["😋", "Taste: Rich, creamy and a little salty."],
      [
        "💡",
        "Good to know: Butter is soft in warm rooms and hard in the fridge!",
      ],
    ],
    story:
      "Bina poured cream into a tightly closed jar with her grandmother. They took turns shaking it until little lumps of butter began to gather. Grandmother drained and finished the butter, then spread a little on warm bread. Bina watched it soften and marvelled at what their shaking had made.",
  },
];
export const images: Record<string, number> = {
  apple: require("../assets/images/apple.jpg"),
  banana: require("../assets/images/banana.jpg"),
  bread: require("../assets/images/bread.jpg"),
  broccoli: require("../assets/images/broccoli.jpg"),
  butter: require("../assets/images/butter.jpg"),
  carrot: require("../assets/images/carrot.jpg"),
  cat: require("../assets/images/cat.jpg"),
  cheese: require("../assets/images/cheese.jpg"),
  corn: require("../assets/images/corn.jpg"),
  cow: require("../assets/images/cow.jpg"),
  cucumber: require("../assets/images/cucumber.jpg"),
  dog: require("../assets/images/dog.jpg"),
  duck: require("../assets/images/duck.jpg"),
  egg: require("../assets/images/egg.jpg"),
  elephant: require("../assets/images/elephant.jpg"),
  giraffe: require("../assets/images/giraffe.jpg"),
  grapes: require("../assets/images/grapes.jpg"),
  honey: require("../assets/images/honey.jpg"),
  lemon: require("../assets/images/lemon.jpg"),
  lion: require("../assets/images/lion.jpg"),
  mango: require("../assets/images/mango.jpg"),
  milk: require("../assets/images/milk.jpg"),
  monkey: require("../assets/images/monkey.jpg"),
  onion: require("../assets/images/onion.jpg"),
  orange: require("../assets/images/orange.jpg"),
  papaya: require("../assets/images/papaya.jpg"),
  pasta: require("../assets/images/pasta.jpg"),
  peas: require("../assets/images/peas.jpg"),
  penguin: require("../assets/images/penguin.jpg"),
  pineapple: require("../assets/images/pineapple.jpg"),
  pizza: require("../assets/images/pizza.jpg"),
  potato: require("../assets/images/potato.jpg"),
  pumpkin: require("../assets/images/pumpkin.jpg"),
  rabbit: require("../assets/images/rabbit.jpg"),
  rice: require("../assets/images/rice.jpg"),
  spinach: require("../assets/images/spinach.jpg"),
  strawberry: require("../assets/images/strawberry.jpg"),
  tomato: require("../assets/images/tomato.jpg"),
  watermelon: require("../assets/images/watermelon.jpg"),
  whale: require("../assets/images/whale.jpg"),
  yogurt: require("../assets/images/yogurt.jpg"),
  zebra: require("../assets/images/zebra.jpg"),
};
