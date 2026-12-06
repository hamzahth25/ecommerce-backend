INSERT INTO categories VALUES
(1, 'Electronics'),
(2, 'Clothes');

INSERT INTO customers VALUES
(1, 'Bilal', 'bilal@gmail.com', '71111111', 'Saida'),
(2, 'Eyad', 'eyad@gmail.com', '72222222', 'Beirut'),
(3, 'Hamza', 'hamza@gmail.com', '73333333', 'Tripoli');

INSERT INTO products VALUES
(1, 1, 'Laptop', 500, 10),
(2, 1, 'Mouse', 20, 30),
(3, 2, 'T-Shirt', 15, 20),
(4, 2, 'Shoes', 50, 0);

INSERT INTO orders VALUES
(1, 1),
(2, 1),
(3, 2);

INSERT INTO order_items VALUES
(1, 1, 1, 1),
(2, 1, 2, 2),
(3, 2, 3, 3),
(4, 3, 2, 1);

INSERT INTO payments VALUES
(1, 1, 540, 'Cash', '2026-11-20'),
(2, 2, 45, 'Card', '2026-11-21'),
(3, 3, 20, 'Cash', '2026-11-22');