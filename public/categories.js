function categoryList(categories, products) {
  if (!products.some(product => product.categoryId === 'uncategorized')) return categories;
  return [...categories, {id:'uncategorized',name:'Uncategorized',description:'Other pieces from the studio.'}];
}

function categoryCards(categories, products, escapeText) {
  return categoryList(categories, products).map(category => {
    const members = products.filter(product => product.categoryId === category.id);
    const cover = members.find(product => product.id === category.cover) || members[0];
    return `<button class="category-card" data-category="${escapeText(category.id)}">
      ${cover ? `<img src="${escapeText(cover.image)}" alt="">` : '<span class="category-cover"></span>'}
      <span class="category-copy"><strong>${escapeText(category.name)}</strong>
      <span>${escapeText(category.description || (members.length + ' pieces'))}</span></span>
    </button>`;
  }).join('');
}

function searchWords(value) {
  return String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
}

function oneEdit(a,b) {
  if (Math.abs(a.length-b.length)>1) return false;
  if(a.length>b.length) [a,b]=[b,a];
  let i=0,j=0,edits=0;
  while(i<a.length&&j<b.length){
    if(a[i]===b[j]){i++;j++;continue;}
    if(++edits>1)return false;
    if(a.length===b.length)i++;
    j++;
  }
  return edits+(b.length-j)<=1;
}

function searchProducts(products, categories, query) {
  const aliases = {candle:'bougie',candles:'bougie',bougies:'bougie',coasters:'coaster','sous-verres':'coaster',vases:'vase',incense:'encens',decor:'decoratif'};
  const normalize = word => aliases[word] || word;
  const terms = searchWords(query).map(normalize);
  if (!terms.length) return products;
  return products.map(product => {
    const category = categories.find(item => item.id === product.categoryId);
    const title = searchWords(product.name).map(normalize);
    const details = searchWords([product.description,product.reference,category?.name,category?.description].join(' ')).map(normalize);
    const scores = terms.map(term => title.includes(term) ? 5 : title.some(word=>word.startsWith(term)) ? 4 :
      details.includes(term) ? 3 : details.some(word=>word.startsWith(term)) ? 2 :
      term.length>=4 && [...title,...details].some(word=>oneEdit(word,term)) ? 1 : 0);
    return {product,score:scores.every(Boolean)?scores.reduce((sum,score)=>sum+score,0):0};
  }).filter(match=>match.score).sort((a,b)=>b.score-a.score).map(match=>match.product);
}