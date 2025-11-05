CREATE TABLE product (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(255) NOT NULL,
  stock INT NOT NULL,
  price INT NOT NULL
);

CREATE TABLE category (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

insert into product ("name", "stock","price") values ('jeans', 25, 200000);

select name, stock, price from product;

insert into product ("name","stock","price") values ('jas', 25, 300000)

update product set "name" = 'celana panjang', "stock" = 20, price = 120000 where id = 3;

delete from product where id = 4;

--category

insert into
 category("name")
values ('fashion'),
('elektronik'),
 ('furnitur');

 update category set "name" = 'electronic' where id = 2;

 