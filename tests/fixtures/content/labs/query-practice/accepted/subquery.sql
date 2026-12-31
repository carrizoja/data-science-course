SELECT name, (SELECT COUNT(*) FROM orders WHERE orders.customer_id = customers.customer_id)
FROM customers
ORDER BY name
