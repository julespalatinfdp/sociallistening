// src/stopwords.js
// Liste de mots vides FR + EN à exclure de l'analyse

module.exports = new Set([
  // Français
  'le','la','les','un','une','des','de','du','au','aux','et','ou','mais','donc','or','ni','car',
  'je','tu','il','elle','on','nous','vous','ils','elles','me','te','se','lui','leur','y','en',
  'ce','cet','cette','ces','mon','ma','mes','ton','ta','tes','son','sa','ses','notre','nos','votre','vos','leurs',
  'que','qui','quoi','dont','où','comment','pourquoi','quand','quel','quelle','quels','quelles',
  'est','es','suis','sont','sommes','êtes','était','étais','étaient','être','avoir','ai','as','a','avons','avez','ont','avait','avaient',
  'pas','plus','très','trop','bien','aussi','encore','déjà','toujours','jamais','rien','tout','tous','toute','toutes',
  'dans','sur','sous','avec','sans','pour','par','entre','vers','chez','depuis','pendant','avant','après',
  'si','alors','donc','ainsi','comme','non','oui','ça','c','d','j','l','n','m','t','s','qu',
  'là','ici','y','en','ne','va','vais','vas','fait','faire','être','peux','peut','peuvent','veux','veut','veulent',
  'moi','toi','soi','eux','leur','les','aux','du','au',
  // English
  'the','a','an','and','or','but','so','to','of','in','on','at','for','with','without','by','from','as','is','are',
  'was','were','be','been','being','am','i','you','he','she','it','we','they','this','that','these','those',
  'my','your','his','her','its','our','their','me','him','us','them','not','no','yes','do','does','did','done',
  'have','has','had','will','would','can','could','should','just','too','very','really','about','if','then','than',
  'what','who','whom','which','when','where','why','how','there','here','up','down','out','off','over','under',
  // Discord-ish / commun
  'http','https','www','com','lol','mdr','ptdr','oui','non','ok','okay','quoi','genre','franchement','wsh','grave',
]);
