// ============================================================
// storage.js — LocalStorage helpers for QUITECH Manager
// ============================================================

const Storage = (() => {
  const PRODUCTS_KEY = 'quitech_products';
  const SALES_KEY = 'quitech_sales';

  const getProducts = () => JSON.parse(localStorage.getItem(PRODUCTS_KEY) || '[]');
  const saveProducts = (products) => localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));

  const getSales = () => JSON.parse(localStorage.getItem(SALES_KEY) || '[]');
  const saveSales = (sales) => localStorage.setItem(SALES_KEY, JSON.stringify(sales));

  const generateId = () => Date.now() + Math.floor(Math.random() * 1000);

  return { getProducts, saveProducts, getSales, saveSales, generateId };
})();
