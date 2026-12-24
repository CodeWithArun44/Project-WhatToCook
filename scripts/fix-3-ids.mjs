import fs from 'node:fs';
let r = fs.readFileSync('src/data/recipes.json', 'utf8');
r = r
  .replaceAll('"amla"', '"gooseberry"')
  .replaceAll('"tender-coconut"', '"coconut_water"')
  .replaceAll('"dragon-fruit"', '"dragon_fruit"');
fs.writeFileSync('src/data/recipes.json', r);
let ings = JSON.parse(fs.readFileSync('src/data/ingredients.json', 'utf8'));
ings = ings.filter((i) => !['amla', 'tender-coconut', 'dragon-fruit'].includes(i.id));
fs.writeFileSync('src/data/ingredients.json', JSON.stringify(ings, null, 2));
