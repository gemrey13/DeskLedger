import Database, { Database as DBDriver } from 'better-sqlite3'; 
import { categories, choices, productPrices, products } from './menu-data';
import path from 'node:path';
import fs from 'node:fs';

// --- CONFIGURATION ---
// Ensures the menu.db is created in the 'public' folder, ready for Vite/Electron to bundle
const DB_FILE_PATH = path.join(__dirname, 'public', 'menu.sqlite3'); 
const NOW_ISO = new Date().toISOString(); 

function generateMenuDB(): void {
    console.log(`Starting generation of menu database at: ${DB_FILE_PATH}`);

    const dbDir = path.dirname(DB_FILE_PATH);
    if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
    }

    if (fs.existsSync(DB_FILE_PATH)) {
        fs.unlinkSync(DB_FILE_PATH);
        console.log('Existing menu.db deleted.');
    }

    let db: DBDriver | null = null;
    try {
        db = new Database(DB_FILE_PATH);
        db.pragma('journal_mode = WAL');
        db.exec(`
            -- Categories (Cigarettes, Foods, Drinks, Misc)
            CREATE TABLE Categories (
              id INTEGER PRIMARY KEY,
              name TEXT UNIQUE NOT NULL,
              sort_order INTEGER
            );
            
            -- Products (Core Items)
            CREATE TABLE Products (
              id INTEGER PRIMARY KEY,
              product_sku TEXT UNIQUE NOT NULL,
              category_id INTEGER,
              name TEXT NOT NULL,
              cost REAL,
              base_price REAL NOT NULL,
              markup REAL NOT NULL,
              is_active INTEGER DEFAULT 1,
              created_at TEXT NOT NULL,
              FOREIGN KEY(category_id) REFERENCES Categories(id)
            );
            
            -- Choices (REG, SMO, ZAP, PANDA, GRAB)
            CREATE TABLE Choices (
              id INTEGER PRIMARY KEY,
              code TEXT UNIQUE NOT NULL,
              name TEXT NOT NULL
            );
            
            -- Product_Prices (Price override per product/choice)
            CREATE TABLE Product_Prices (
              product_id INTEGER NOT NULL,
              choice_id INTEGER NOT NULL,
              price_override REAL,
              PRIMARY KEY (product_id, choice_id),
              FOREIGN KEY(product_id) REFERENCES Products(id),
              FOREIGN KEY(choice_id) REFERENCES Choices(id)
            );
            
            -- Discounts (Percentage or Fixed amount)
            CREATE TABLE Discounts (
              id INTEGER PRIMARY KEY,
              name TEXT NOT NULL,
              type TEXT NOT NULL, -- 'PERCENT' or 'FIXED'
              value REAL NOT NULL,
              is_active INTEGER DEFAULT 1
            );
            
            -- Promo_Templates (Combo Meal, Cocktail, Set Meals, etc.)
            CREATE TABLE Promo_Templates (
              id INTEGER PRIMARY KEY,
              name TEXT UNIQUE NOT NULL,
              description TEXT
            );
            
            -- Product_Promos (Linking products to template groups)
            CREATE TABLE Product_Promos (
              product_id INTEGER NOT NULL,
              promo_template_id INTEGER NOT NULL,
              PRIMARY KEY (product_id, promo_template_id),
              FOREIGN KEY(product_id) REFERENCES Products(id),
              FOREIGN KEY(promo_template_id) REFERENCES Promo_Templates(id)
            );
        `);
        console.log('All menu tables created.');

        // --- 2. DATA SEEDING ---
        
        const insertCategory = db.prepare('INSERT INTO Categories (id, name, sort_order) VALUES (?, ?, ?)');
        categories.forEach(cat => insertCategory.run(cat.id, cat.name, cat.sort_order));

        const insertChoice = db.prepare('INSERT INTO Choices (id, code, name) VALUES (?, ?, ?)');
        choices.forEach(c => insertChoice.run(c.id, c.code, c.name));

        const insertProduct = db.prepare('INSERT INTO Products (id, product_sku, category_id, name, cost, base_price, markup, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        products.forEach(p => insertProduct.run(p.id, p.sku, p.category_id, p.name, p.cost, p.base_price, p.markup, p.active, NOW_ISO));

        const insertPrice = db.prepare('INSERT INTO Product_Prices (product_id, choice_id, price_override) VALUES (?, ?, ?)');
        productPrices.forEach(pp => insertPrice.run(pp.product_id, pp.choice_id, pp.price_override));
        
        console.log('Initial menu data seeded successfully.');

    } catch (error) {
        console.error('Error during menu database generation:', error);
    } finally {
        if (db) {
            db.close();
            console.log(`Successfully generated and closed menu.db at ${DB_FILE_PATH}`);
        }
    }
}

generateMenuDB();