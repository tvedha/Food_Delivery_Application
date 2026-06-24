const fs = require('fs');
const glob = require('glob');

const files = [
  'frontend/src/pages/Home.jsx',
  'frontend/src/pages/Menu.jsx',
  'frontend/src/pages/FoodDetail.jsx',
  'frontend/src/pages/Cart.jsx',
  'frontend/src/pages/Checkout.jsx',
  'frontend/src/pages/admin/Dashboard.jsx',
  'frontend/src/pages/admin/Orders.jsx'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  // Replace >${ with >₹{ (in JSX text)
  content = content.replace(/>\$\{/g, '>₹{');
  
  // Replace >$${ with >₹${ (if any)
  content = content.replace(/>\$\$\{/g, '>₹${');

  // Specific replacements
  // Dashboard.jsx L85: <h2>${
  content = content.replace(/<h2>\$\{/g, '<h2>₹{');
  
  // Checkout.jsx L97: Place Order • $$
  content = content.replace(/Place Order • \$\$\{/g, 'Place Order • ₹${');

  // FoodDetail L62: >\s*\$\{
  content = content.replace(/>\s*\$\{/g, match => match.replace('$', '₹'));

  fs.writeFileSync(file, content);
  console.log('Fixed', file);
});
