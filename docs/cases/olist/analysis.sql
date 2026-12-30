-- Olist. Compare calendar days. One order per row, last answered review retained.
CREATE TEMP TABLE ranked AS SELECT order_id, CAST(review_score AS INTEGER) AS score,
ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY review_answer_timestamp DESC, CAST(review_score AS INTEGER) DESC) AS rn
FROM order_reviews;
CREATE TEMP TABLE base AS
SELECT o.order_id, c.customer_state AS region,
 CASE WHEN o.order_purchase_timestamp<'2018-04-01' THEN 'Q1' ELSE 'Q2' END AS quarter,
 DATE(o.order_delivered_customer_date)>DATE(o.order_estimated_delivery_date) AS late,
 r.score, CASE WHEN r.score IS NOT NULL THEN r.score<=2 END AS low,
 CAST(JULIANDAY(DATE(o.order_delivered_customer_date))-JULIANDAY(DATE(o.order_estimated_delivery_date)) AS INTEGER) AS days_late
FROM orders o JOIN customers c USING(customer_id)
LEFT JOIN ranked r ON r.order_id=o.order_id AND r.rn=1
WHERE o.order_purchase_timestamp >= '2018-01-01' AND o.order_purchase_timestamp < '2018-07-01'
AND o.order_status='delivered' AND DATE(o.order_delivered_customer_date) IS NOT NULL AND DATE(o.order_estimated_delivery_date) IS NOT NULL;
CREATE TEMP VIEW cohort AS
SELECT late, COUNT(*) AS delivered,COUNT(score) AS reviewed,SUM(low) AS low, ROUND(100.0*AVG(low),2) AS pct_low_among_reviewed
FROM base GROUP BY late;
CREATE TEMP VIEW market AS
SELECT region,COUNT(*) AS delivered,SUM(late) AS late,ROUND(100.0*AVG(late),2) AS pct_late,
COUNT(score) AS reviewed, SUM(late*low) AS late_and_low,

ROUND(100.0*AVG(CASE WHEN late THEN low END),2) AS pct_low_late_reviews,
ROUND(100.0*AVG(CASE WHEN NOT late THEN low END),2) AS pct_low_ontime_reviews
FROM base GROUP BY region ORDER BY late_and_low DESC,region;
CREATE TEMP VIEW route AS
SELECT quarter, region, COUNT(*) AS delivered, SUM(late) AS late, COUNT(score) AS reviewed, SUM(late*low) AS late_and_low,
ROUND(100.0*AVG(late),2) AS pct_late
FROM base GROUP BY quarter,region ORDER BY quarter,late_and_low DESC,region;
CREATE TEMP VIEW reply AS
SELECT CASE WHEN days_late<=0 THEN 'on time' WHEN days_late<=3 THEN '1-3' WHEN days_late<=7 THEN '4-7' ELSE '8+' END AS days_past_promise, COUNT(*) AS delivered, COUNT(score) AS reviewed,SUM(low) AS low, ROUND(100.0*AVG(low),2) AS pct_low FROM base GROUP BY 1;
