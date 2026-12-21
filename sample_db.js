// The sample database for the SQL mode of the online compiler (code.js). It is built fresh for every run,
// so readers can change it freely. PR_DB_TABLES describes it for the page.
const PR_SAMPLE_DB=`CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT);
INSERT INTO departments VALUES
 (1, 'Engineering', 'Bengaluru'), (2, 'Sales', 'Mumbai'), (3, 'Marketing', 'Mumbai'),
 (4, 'Finance', 'Pune'), (5, 'Support', 'Hyderabad'), (6, 'Legal', 'Delhi');

CREATE TABLE employees (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT, dept_id INTEGER REFERENCES departments(id),
  manager_id INTEGER REFERENCES employees(id), salary INTEGER, hire_date TEXT, city TEXT);
INSERT INTO employees VALUES
 (1, 'Ananya Rao', 'ananya@example.com', 1, NULL, 3200000, '2017-04-03', 'Bengaluru'),
 (2, 'Vikram Shah', 'vikram@example.com', 2, NULL, 2600000, '2018-01-15', 'Mumbai'),
 (3, 'Priya Nair', 'priya@example.com', 1, 1, 2100000, '2019-07-01', 'Bengaluru'),
 (4, 'Arjun Mehta', 'arjun@example.com', 1, 3, 1450000, '2021-02-10', 'Pune'),
 (5, 'Sneha Iyer', 'sneha@example.com', 1, 3, 1450000, '2021-08-23', 'Chennai'),
 (6, 'Rahul Verma', 'rahul@example.com', 2, 2, 1200000, '2020-05-11', 'Mumbai'),
 (7, 'Kavya Reddy', 'kavya@example.com', 2, 2, 980000, '2022-03-07', 'Hyderabad'),
 (8, 'Imran Khan', 'imran@example.com', 3, NULL, 1800000, '2019-11-18', 'Mumbai'),
 (9, 'Neha Gupta', 'neha@example.com', 3, 8, 900000, '2023-01-09', 'Delhi'),
 (10, 'Rohan Das', 'rohan@example.com', 4, NULL, 2200000, '2016-09-26', 'Pune'),
 (11, 'Meera Pillai', 'meera@example.com', 4, 10, 1150000, '2020-12-01', 'Kochi'),
 (12, 'Aditya Singh', 'aditya@example.com', 5, NULL, 1300000, '2018-06-04', 'Hyderabad'),
 (13, 'Pooja Joshi', 'pooja@example.com', 5, 12, 650000, '2023-06-19', 'Hyderabad'),
 (14, 'Karan Malhotra', 'karan@example.com', 5, 12, 700000, '2022-10-03', 'Delhi'),
 (15, 'Divya Menon', 'priya@example.com', 1, 3, 1600000, '2020-04-20', 'Bengaluru'),
 (16, 'Sameer Kulkarni', NULL, 1, 1, 2400000, '2018-03-12', 'Pune');

CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, signup_date TEXT);
INSERT INTO customers VALUES
 (1, 'Aarav Traders', 'Mumbai', '2023-01-05'), (2, 'Bharat Foods', 'Delhi', '2023-02-11'),
 (3, 'Chennai Textiles', 'Chennai', '2023-03-02'), (4, 'Deccan Books', 'Hyderabad', '2023-04-18'),
 (5, 'Eastern Electronics', 'Kolkata', '2023-05-09'), (6, 'Fresh Farms', 'Pune', '2023-06-21'),
 (7, 'Ganga Crafts', 'Varanasi', '2023-08-30'), (8, 'Himalaya Tea', 'Darjeeling', '2024-01-12');

CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT, price INTEGER);
INSERT INTO products VALUES
 (1, 'Laptop', 'Electronics', 65000), (2, 'Phone', 'Electronics', 22000), (3, 'Headphones', 'Electronics', 3500),
 (4, 'Office chair', 'Furniture', 12000), (5, 'Desk', 'Furniture', 18000), (6, 'Notebook pack', 'Stationery', 450),
 (7, 'Pen set', 'Stationery', 300), (8, 'Water bottle', 'Home', 800), (9, 'Monitor', 'Electronics', 14000);

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), order_date TEXT, status TEXT);
INSERT INTO orders VALUES
 (1, 1, '2024-01-03', 'delivered'), (2, 2, '2024-01-04', 'delivered'), (3, 1, '2024-01-10', 'delivered'),
 (4, 3, '2024-01-15', 'cancelled'), (5, 4, '2024-02-01', 'delivered'), (6, 2, '2024-02-03', 'shipped'),
 (7, 5, '2024-02-14', 'delivered'), (8, 1, '2024-02-20', 'shipped'), (9, 6, '2024-03-02', 'pending'),
 (10, 4, '2024-03-05', 'delivered'), (11, NULL, '2024-03-06', 'pending'), (12, 3, '2024-03-08', 'delivered');

CREATE TABLE order_items (order_id INTEGER REFERENCES orders(id), product_id INTEGER REFERENCES products(id), quantity INTEGER);
INSERT INTO order_items VALUES
 (1, 1, 2), (1, 3, 2), (2, 6, 20), (2, 7, 10), (3, 4, 4), (3, 5, 2), (4, 2, 1), (5, 9, 3), (5, 3, 3),
 (6, 8, 25), (7, 1, 1), (7, 2, 2), (8, 6, 50), (9, 5, 1), (10, 4, 6), (11, 7, 5), (12, 2, 3), (12, 8, 6);
`;
// [table, columns, what it holds]
const PR_DB_TABLES=[
 ['departments','id, name, city','6 departments'],
 ['employees','id, name, email, dept_id, manager_id, salary, hire_date, city','16 employees, salaries in rupees a year'],
 ['customers','id, name, city, signup_date','8 business customers'],
 ['products','id, name, category, price','9 products, prices in rupees'],
 ['orders','id, customer_id, order_date, status','12 orders'],
 ['order_items','order_id, product_id, quantity','what each order contains']];
