-- 1. Show all products.
-- 2. Show all customers.
-- 3. Find products between $10 and $100.
-- 4. Find products that are out of stock.
-- 5. Find products cheaper than $100 and available in stock.
-- 6. Show the three most expensive products.
-- 7. Show products with their category names.
-- 8. Show orders with customer names.
-- 9. Find customers who never placed an order.
-- 10. Show products and quantities in each order.
-- 11. Calculate the total amount spent by each customer.
-- 12. Count all customers.
-- 13. Calculate total store revenue.
-- 14. Find customers who placed more than one order.
-- 15. Find products more expensive than the average price.
-- 16. Find products that generated the highest revenue.
-- 17. Insert a new product.
-- 18. Update the price of a product.
-- 19. Delete a product.


-- 1.
SELECT * FROM customers;

-- 2.
SELECT * FROM products;

-- 3.-
SELECT * FROM products
WHERE price BETWEEN 10 AND 100;

-- 4.
SELECT * FROM products
WHERE stock = 0;

-- 5.
SELECT * FROM products
WHERE price < 100 AND stock > 0;

-- 6.
SELECT * FROM products
ORDER BY price DESC
LIMIT 3;

-- 7.
SELECT products.name, categories.name
FROM products
INNER JOIN categories
ON products.category_id = categories.category_id;

-- 8.
SELECT orders.order_id, customers.name
FROM orders
INNER JOIN customers
ON orders.customer_id = customers.customer_id;

-- 9.
SELECT customers.name
FROM customers
LEFT JOIN orders
ON customers.customer_id = orders.customer_id
WHERE orders.order_id IS NULL;

-- 10.
SELECT orders.order_id, products.name,
       order_items.quantity
FROM orders
INNER JOIN order_items
ON orders.order_id = order_items.order_id
INNER JOIN products
ON order_items.product_id = products.product_id;

-- 11.
SELECT customers.name, SUM(payments.amount)
FROM customers
INNER JOIN orders
ON customers.customer_id = orders.customer_id
INNER JOIN payments
ON orders.order_id = payments.order_id
GROUP BY customers.customer_id;

-- 12.
SELECT COUNT(*) FROM customers;

-- 13.
SELECT SUM(amount) FROM payments;

-- 14.
SELECT customer_id, COUNT(*)
FROM orders
GROUP BY customer_id
HAVING COUNT(*) > 1;

-- 15.
SELECT * FROM products
WHERE price > (
    SELECT AVG(price)
    FROM products
);

-- 16.
SELECT products.name,
       SUM(products.price * order_items.quantity) AS revenue
FROM products
INNER JOIN order_items
ON products.product_id = order_items.product_id
GROUP BY products.product_id
ORDER BY revenue DESC;