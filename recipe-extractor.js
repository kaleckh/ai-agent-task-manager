const https = require('https');

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return fetchUrl(res.headers.location).then(resolve).catch(reject);
      }
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve(data));
    });
    req.on('error', reject);
  });
}

async function extractRecipe(url) {
  console.log('Fetching:', url, '\n');
  const html = await fetchUrl(url);
  
  // Find ALL script tags with JSON-LD
  const scripts = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
  
  for (const script of scripts) {
    try {
      const jsonStr = script.replace(/<script[^>]*>/i, '').replace(/<\/script>/i, '').trim();
      let json = JSON.parse(jsonStr);
      
      // Handle @graph arrays
      if (json['@graph']) json = json['@graph'];
      
      // Find Recipe type
      const recipe = Array.isArray(json) 
        ? json.find(x => x['@type'] === 'Recipe' || x['@type']?.includes?.('Recipe'))
        : (json['@type'] === 'Recipe' || json['@type']?.includes?.('Recipe') ? json : null);
      
      if (recipe) {
        console.log('╔══════════════════════════════════════════════════════╗');
        console.log('║      🍳 RECIPE (zero life story, zero ads)          ║');
        console.log('╚══════════════════════════════════════════════════════╝\n');
        
        console.log(`📖 ${recipe.name}\n`);
        
        const prep = recipe.prepTime?.replace('PT','').replace('H',' hr ').replace('M',' min').toLowerCase();
        const cook = recipe.cookTime?.replace('PT','').replace('H',' hr ').replace('M',' min').toLowerCase();
        if (prep) console.log(`⏱️  Prep: ${prep}`);
        if (cook) console.log(`🔥 Cook: ${cook}`);
        console.log(`🍽️  Serves: ${recipe.recipeYield || 'N/A'}\n`);
        
        console.log('━━━ INGREDIENTS ━━━');
        (recipe.recipeIngredient || []).forEach(i => console.log(`  • ${i}`));
        
        console.log('\n━━━ INSTRUCTIONS ━━━');
        (recipe.recipeInstructions || []).forEach((step, i) => {
          const text = typeof step === 'string' ? step : step.text;
          if (text) console.log(`  ${i + 1}. ${text}\n`);
        });
        
        return;
      }
    } catch (e) {
      // Try next script
    }
  }
  console.log('No structured recipe data found. Scripts found:', scripts.length);
}

extractRecipe(process.argv[2] || 'https://www.seriouseats.com/the-best-slow-cooked-bolognese-sauce-recipe');
