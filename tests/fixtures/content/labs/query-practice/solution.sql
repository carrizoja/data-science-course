SELECT customers.name, COUNT(orders.order_id) AS orders
FROM customers
LEFT JOIN orders ON customers.customer_id = orders.customer_id
GROUP BY customers.customer_id;
