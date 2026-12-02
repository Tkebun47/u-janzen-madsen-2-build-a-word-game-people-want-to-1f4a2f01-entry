// LETTERBURN's word list: common English words, 3 to 8 letters, no proper
// nouns, no hyphens. A word is playable only when it is in this list, starts
// with the chain's next letter, has no burnt-out letter in it, and has not
// been played already this game. The list is the game's content: keep it to
// words a person would actually know, so a rejected word feels fair.
const WORD_TEXT = `
// A
able about above absent accept access accident accuse across action active actual add admit adopt adult advice afraid after again age agent ago agree ahead alarm album alert alike alive allow alone along aloud alpha also alter always amaze amber amount ancient anger angle angry animal ankle answer antique anxiety any apart apple apply april arch area argue arise arm army around arrange arrest arrive arrow art artist ash ask asleep aspect assess asset assign assist assume assure athlete atlas attack attempt attend attract august aunt author autumn average avoid awake award aware awful awkward axis
// B
baby back bacon badge badly bag bake balance ball band bank bar bare bark barn base basic basin basis basket bath battle bay beach beam bean bear beard beast beat beauty become bed bee beef before begin behave behind being belief bell belong below belt bench bend benefit berry beside best bet better beyond big bill bind bird birth bit bite bitter black blade blame blank blast blaze bleed blend bless blind block blood bloom blow blue board boat body boil bold bolt bomb bond bone bonus book boom boost boot border born borrow boss both bother bottle bottom bound bowl box brain branch brave bread break breath breeze brick bride bridge brief bright bring broad broke bronze brook broom brother brown brush bubble bucket budget bug build bulb bulk bullet bunch bundle burden burn burst bury bus bush business busy but butter button buy buyer
// C
cabin cable cage cake call calm camera camp canal cancel cancer candle candy canvas cap capital captain capture car card care career careful carpet carry cart case cash cast castle cat catch cattle cause cease ceiling  cell cent center century chain chair chalk chance change channel chaos chapter charge charity chart chase cheap check cheese chef chest chicken chief child chill chip choice choose chop church circle citizen city civil claim class clean clear clerk clever click client cliff climb clock close cloth cloud club coach coal coast coat code coffee coin cold collar collect college color column comb come comfort comic command comment common company compare compete complete complex compose concert  conduct cone confess  confirm congress connect consent consider consist constant consult contact contain content contest context cook cool cope copy core corn corner correct cost cotton couch cough could count county couple courage course court cousin cover crack craft crash crazy cream create credit creek crew crime crisis crisp critic crop cross crowd crown crucial cruel cruise crush cry culture cup cure curious current curtain curve custom cut cycle
// D
daily dairy damage dance danger dare dark data date daughter dawn day dead deal dear death debate debt decade decide deck declare decline deep deer defeat defend define degree delay deliver demand demo dense deny depart depend deposit depth deputy derive describe desert design desk despite detail detect develop device devote diagram dial diamond diary dice did die diet differ  dig digital dim dinner direct dirt dirty disagree  disaster discount discover discuss disease dish dismiss display distance distinct district divide doctor dog doll domain donate door double doubt down dozen draft drag drain drama draw dream dress drift drink drive drop drum dry duck due dull dump dust duty
// E
each eager eagle ear early earn earth ease east easy eat echo edge edit educate effect effort egg eight either elbow elder elect elegant element elephant else email embark emerge ember emotion empire employ empty enable end enemy energy engage engine enjoy enough enter entire entry equal error escape essay   estate estimate even evening event every evidence evil exact exam example exceed except exchange excite excuse exercise exist exit expand expect explain explore export expose express extend extra extreme eye
// F
face fact factor fail fair faith fall false family famous fancy far farm fashion fast fat fate father fault favor fear feather feature february fee feed feel fellow fence fever few field fierce fifth fight figure file fill film final finance find fine finger finish fire firm first fish fit fix flag flame flash flat flavor flee fleet flesh flight float flood floor flour flow fluent fly focus fog fold folk follow food fool foot for force forest forget fork form formal former forth fortune forward found four frame free freeze fresh friend from front frost fruit fuel full fun fund funny fur future
// G
gain galaxy gallery game gap garden garlic gas gate gather gave gear gem gender general gentle genuine gesture get ghost giant gift girl give glad glass global glory glove glow goal goat god gold golf good govern grab grace grade grain grand grant grape graph grasp grass grateful grave gray great green greet grey grief grin grip grocery ground group grow growth  guard guess guest guide guilty guitar gun guy
// H
habit hair half hall hand handle hang happen happy hard harm harvest hat hate have hawk head heal health hear heart heat heavy height hello helmet help hence her herb here hero hers herself hey hidden high hill hint hire his history hit hobby hold hole holiday hollow holy home honest honey honor hope horizon horn horse hospital host hotel hour house however huge human humor hundred hunt hurry hurt husband
// I
ice icon idea ideal identify idle ignore ill image imagine impact import improve inch incident include income increase indeed index indoor infant infect inform initial injury inner input insect inside insist inspect inspire install instance instead  insult intact intake integer intend intense intent interact interest internal  internet   interval  into  invent invest invite involve iron island issue it item its itself
// J
jacket jail jam january jar jaw jazz jeans jelly jet jewel jigsaw jingle job join joint joke joker jolly jolt journal journey joy judge juice july jump june jungle junior just justice
// K
keen keep kayak keeper kernel kettle key kick kid kidney kill kind king kingdom kiss kitchen kitten kiwi knee kneel knife knight knob knot knock know known
// L
label labor lack ladder lady lake lamp land lane language lap large largely laser last late laugh launch law lawn layer lazy lead leader leaf league lean learn least leather leave lecture left leg legal lemon lend length lens less lesson let letter level library license lid life lift light like likely limb limit line link lion lip liquid list listen little live load loan local lock log lonely long look loose lose loss lost lot loud love low lower luck luggage lump lunch lung
// M
machine mad made magic magnet mail main major make male mall man manage manner many map march margin marine mark market marriage married marry mask mass master match mate math matter may mayor meal mean measure meat media medical medium meet member memory mental mention menu mercy mere merit mess message metal meter method middle might mild mile milk mill mind mine minor minute mirror miss mission mistake mix mode model modern modest moment money monitor monkey month mood moon moral more morning most mother motion motor mount mountain mouse mouth move movie much mud multiple muscle museum music must mutual my myself mystery myth
// N
nail name narrow nation native natural nature near neat  neck need needle negative neighbor nerve nest net network never new news next nice night nine no noble nod noise none nor normal north nose note nothing notice notion novel now number nurse nut
// O
oak obey object observe obtain obvious occasion ocean october odd off offer office officer often oil old olympic on once one only onto open opera opinion oppose option or orange orbit order ordinary organ origin other ought our out outcome outer outfit output outside oven over owe own owner
// P
pace pack page pain paint pair palace pale panel panic paper parade parent park part party pass past path patient pattern pause pay peace peak peanut pearl pen pencil people pepper perfect perform perhaps period  permit person pet phase phone photo phrase physical piano pick picnic picture piece pig pill pilot pin pink pioneer pipe pitch pity place plain plan plane planet plant plastic plate play pleasant please plenty plot plug plus pocket poem poet point police policy polish polite pond pool poor pop popular port pose position positive possess possible post pot potato pound pour powder power praise pray precise predict prefer prepare present press pretty prevent price pride priest prime prince print prior prison private prize probable problem proceed process produce profile profit program progress project promise prompt proof proper property propose protect proud prove provide public pull pulse pump punch pupil purchase pure purple purpose push put
// Q
quad quaint quake quarry quarter quay queen queer quench query quest queue quick quiet quill quilt quit quite quiz quota quote
// R
rabbit race radio rail rain raise rally random range rank rapid rare rate rather raw reach react read ready real reason rebel recall receive recent recipe record recover red reduce refer reflect reform refuse regard region regret regular relate release relief remain remark remember remind remote remove rent repair repeat replace reply report  require rescue research reserve resist resolve resort resource respect respond rest result return reveal review reward rice rich ride ridge right rigid ring rise risk river road roar roast rock rocket role roll roof room root rope rose rough round route royal rub rude rug rule run rural rush
// S
sad safe sail salad sale salt same sample sand satisfy save say scale scan scare scene school science scope score scrap scratch scream screen screw script sea seal search season seat second secret section sector secure see seed seek seem select sell send senior sense sentence separate series serious serve session set settle seven several severe shade shadow shake shall shame shape share sharp she sheep sheet shelf shell shelter shift shine ship shirt shock shoe shoot shop shore short shot should shoulder shout show shower shut shy sick side sigh sight sign signal silent silk silly silver similar simple since sing single sink sir sister sit site six size ski skill skin skirt sky sleep slice slide slight slim slip slope slow small smart smell smile smoke smooth snack snake snow so soap soccer social sock soft soil solar soldier solid solve some son song soon sorry sort soul sound soup source south space spare speak special speed spell spend sphere spin spirit split spoke sport spot spread spring square stable staff stage stair stand star start state station stay steady steak steal steam steel steep stem step stick still sting stir stock stomach stone stood stop store storm story stove straight strange strap straw stream street stress stretch strict strike string strip stroke strong struggle student studio study stuff stupid style subject submit success such sudden suffer sugar suggest suit summer sun super supply support suppose sure surface surprise surround survey survive suspect swallow swear sweat sweet swim swing switch symbol symptom system
// T
table tackle tail take tale talk tall tank tape target task taste tax tea teach team tear tech tell ten tend tennis tent term test text than thank that the their them theme then theory there these they thick thief thin thing think third this thorough those though thought thousand threat three throat through throw thumb thursday thus ticket tide tie tiger tight time tin tiny tip tire title to toast today toe together toilet token told tomato tomorrow ton tone tongue tonight too tool tooth top topic total touch tough tour toward towel tower town toy trace track trade train transfer trap travel tray treat tree trend trial tribe trick trip troop trouble truck true trust truth try tube tuesday tune tunnel turn twelve twenty twice twin two type typical
// U
ugly ultimate umbrella unable uncle under undo unfair uniform union unit unity united universe unknown unless until up upon upper upset urban urge us use used useful usual unzip upwards
// V
vacant vague valid valley value van various vast  vehicle venture verb very vessel veteran via victim victory video view village vine vintage violin virtual virus visible vision visit visual vital vivid vocal voice volume vote voyage
// W
wage wait wake walk wall want war warm warn wash waste watch water wave way weak wealth weapon wear weather web wedding week weird welcome well west wet whale what wheat wheel when where whether which while whisper white who whole whose why wide widow wife wild will win wind window windy wine wing winner winter wipe wire wisdom wise wish with within without witness wolf woman wonder wood wool word work world worry worth would wound wrap wrist write wrong
// X
xenon xerox xray xylem
// Y
yard yarn yawn year yeast yell yellow yes yet yield yoga yonder young your youth yummy
// Z
zap zeal zebra zenith zero zig zigzag zinc zip zipper zodiac zone zoom zoo zest
`;
export const WORDS = new Set(
  WORD_TEXT.split('\n')
    .filter((line) => !line.trim().startsWith('//'))
    .join(' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3),
);
export function isWord(word) {
  return WORDS.has(word);
}
