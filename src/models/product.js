import Pool from '../config/db.js';

// ✅ Get all products with pagination and sorting
const selectAll = ({ limit, offset, sort, sortby }) => {
  return Pool.query(
    `SELECT * FROM product ORDER BY ${sortby} ${sort} LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
};

// ✅ Get one product by ID
const select = async (id) => {
  return await Pool.query(
    `SELECT id, name, stock, price, avatar_url, description FROM product WHERE id = $1`,
    [id]
  );
};

// ✅ Insert a new product
const insert = async (data) => {
  const { name, stock, price, avatar_url, description } = data;
  return await Pool.query(
    `INSERT INTO product (name, stock, price, avatar_url, description)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [name, stock, price, avatar_url, description]
  );
};

// ✅ Update existing product
const update = async (data) => {
  const { id, name, stock, price, avatar_url, description } = data;
  return await Pool.query(
    `UPDATE product 
     SET name = $1, stock = $2, price = $3, avatar_url = $4, description = $5 
     WHERE id = $6 
     RETURNING *`,
    [name, stock, price, avatar_url, description, id]
  );
};

// ✅ Delete product by ID
const deleteData = async (id) => {
  return await Pool.query(`DELETE FROM product WHERE id = $1`, [id]);
};

// ✅ Count total products
const countData = () => {
  return Pool.query(`SELECT COUNT(*) FROM product`);
};

// ✅ (Optional) Find by ID (not used yet)
const findId = (id) => {
  return Pool.query(`SELECT id FROM product WHERE id = $1`, [id]);
};

export {
  selectAll,
  select,
  insert,
  update,
  deleteData,
  countData,
  findId
};
