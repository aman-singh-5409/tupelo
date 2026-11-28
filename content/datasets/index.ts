import type { DatasetId } from '@/lib/types';
export const DATASETS: Record<DatasetId, { id: DatasetId; name: string; blurb: string; sql: string }> = {
ecommerce: { id: 'ecommerce', name: 'E-commerce', blurb: '1k customers, 200 products, 30k orders, 60k order items. No secondary indexes on purpose.', sql: `
CREATE TABLE categories(id int PRIMARY KEY, name text NOT NULL, parent_id int REFERENCES categories(id));
INSERT INTO categories SELECT i,'Category '||i, CASE WHEN i>5 THEN (i-1)%5+1 END FROM generate_series(1,15) i;
CREATE TABLE customers(id int PRIMARY KEY, name text NOT NULL, email text NOT NULL, country text NOT NULL, created_at timestamptz NOT NULL);
INSERT INTO customers SELECT i,'Customer '||i,'user'||CASE WHEN i%100=0 THEN i-1 ELSE i END||'@example.com',(ARRAY['US','UK','IN','DE','BR'])[i%5+1],'2023-01-01'::timestamptz+(i||' hours')::interval FROM generate_series(1,1000) i;
CREATE TABLE addresses(id serial PRIMARY KEY, customer_id int NOT NULL REFERENCES customers(id), city text);
INSERT INTO addresses(customer_id,city) SELECT i,(ARRAY['Austin','London','Pune','Berlin','Recife'])[i%5+1] FROM generate_series(1,1000) i;
CREATE TABLE products(id int PRIMARY KEY, name text NOT NULL, category_id int REFERENCES categories(id), price numeric(10,2) NOT NULL CHECK(price>0), stock int NOT NULL DEFAULT 0);
INSERT INTO products SELECT i,'Product '||i,(i%10)+6,(5+(i*37)%295)::numeric,(i*13)%500 FROM generate_series(1,200) i;
CREATE TABLE orders(id int PRIMARY KEY, customer_id int NOT NULL REFERENCES customers(id), status text NOT NULL, total numeric(10,2) NOT NULL, created_at timestamptz NOT NULL);
INSERT INTO orders SELECT i,(i*7919)%900+1,(ARRAY['paid','paid','paid','shipped','delivered','cancelled'])[i%6+1],(10+(i*31)%490)::numeric,'2024-01-01'::timestamptz+((i*17)||' minutes')::interval FROM generate_series(1,30000) i;
CREATE TABLE order_items(id int PRIMARY KEY, order_id int NOT NULL REFERENCES orders(id), product_id int NOT NULL REFERENCES products(id), qty int NOT NULL, unit_price numeric(10,2) NOT NULL);
INSERT INTO order_items SELECT i,(i-1)/2+1,(i*53)%200+1,(i%4)+1,(5+(i*37)%295)::numeric FROM generate_series(1,60000) i;
CREATE TABLE payments(id serial PRIMARY KEY, order_id int NOT NULL REFERENCES orders(id), amount numeric(10,2), status text, paid_at timestamptz);
INSERT INTO payments(order_id,amount,status,paid_at) SELECT id,total,'succeeded',created_at+interval '2 minutes' FROM orders WHERE status<>'cancelled';
CREATE TABLE inventory(product_id int REFERENCES products(id), warehouse text, qty int, PRIMARY KEY(product_id,warehouse));
INSERT INTO inventory SELECT p.id,w,(p.id*7)%100 FROM products p, unnest(ARRAY['east','west']) w;
ANALYZE;` },
saas: { id: 'saas', name: 'SaaS subscriptions', blurb: '20 organizations, 300 users (with manager hierarchy), subscriptions, invoices, usage, JSONB audit logs.', sql: `
CREATE TABLE organizations(id int PRIMARY KEY,name text NOT NULL,plan text NOT NULL,created_at date NOT NULL);
INSERT INTO organizations SELECT i,'Org '||i,(ARRAY['free','pro','team','enterprise'])[i%4+1],'2023-01-01'::date+i*20 FROM generate_series(1,20) i;
CREATE TABLE users(id int PRIMARY KEY,org_id int NOT NULL REFERENCES organizations(id),email text NOT NULL UNIQUE,role text NOT NULL,manager_id int REFERENCES users(id),last_login timestamptz);
INSERT INTO users SELECT i,(i%20)+1,'u'||i||'@saas.test',CASE WHEN i<=20 THEN 'admin' ELSE 'member' END,CASE WHEN i>1 THEN (i-2)/3+1 END,CASE WHEN i%7<>0 THEN '2024-06-01'::timestamptz-((i%90)||' days')::interval END FROM generate_series(1,300) i;
CREATE TABLE subscriptions(id int PRIMARY KEY,org_id int NOT NULL REFERENCES organizations(id),plan text NOT NULL,status text NOT NULL,started_at date NOT NULL,ended_at date);
INSERT INTO subscriptions SELECT i,i,(ARRAY['free','pro','team','enterprise'])[i%4+1],CASE WHEN i%5=0 THEN 'cancelled' ELSE 'active' END,'2023-02-01'::date+i*20,CASE WHEN i%5=0 THEN '2024-03-01'::date END FROM generate_series(1,20) i;
CREATE TABLE invoices(id int PRIMARY KEY,org_id int NOT NULL REFERENCES organizations(id),amount numeric(10,2) NOT NULL,issued_on date NOT NULL,paid boolean NOT NULL);
INSERT INTO invoices SELECT i,(i-1)%20+1,(50+((i*97)%950))::numeric,'2024-01-01'::date+((i-1)/20)*30,i%9<>0 FROM generate_series(1,240) i;
CREATE TABLE usage_records(id int PRIMARY KEY,org_id int NOT NULL REFERENCES organizations(id),metric text NOT NULL,qty int NOT NULL,recorded_at timestamptz NOT NULL);
INSERT INTO usage_records SELECT i,i%20+1,(ARRAY['api_calls','storage_gb','seats'])[i%3+1],(i*29)%1000,'2024-01-01'::timestamptz+((i*53)||' minutes')::interval FROM generate_series(1,5000) i;
CREATE TABLE audit_logs(id int PRIMARY KEY,actor_id int REFERENCES users(id),action text NOT NULL,details jsonb NOT NULL,at timestamptz NOT NULL);
INSERT INTO audit_logs SELECT i,(i%300)+1,(ARRAY['login','update_profile','delete_project','export'])[i%4+1],jsonb_build_object('ip','10.0.'||(i%5)||'.'||(i%50),'ok',i%11<>0,'tags',jsonb_build_array('t'||(i%3),'t'||(i%7))),'2024-05-01'::timestamptz+((i*11)||' minutes')::interval FROM generate_series(1,2000) i;
ANALYZE;` },
banking: { id: 'banking', name: 'Banking', blurb: '50 accounts with CHECK(balance >= 0), transfers, a ledger of transactions, beneficiaries.', sql: `
CREATE TABLE accounts(id int PRIMARY KEY,owner text NOT NULL,balance numeric(12,2) NOT NULL CHECK(balance>=0),opened_on date NOT NULL);
INSERT INTO accounts SELECT i,'Owner '||i,((i*137)%5000+100)::numeric,'2022-01-01'::date+i*7 FROM generate_series(1,50) i;
CREATE TABLE transfers(id serial PRIMARY KEY,from_acct int NOT NULL REFERENCES accounts(id),to_acct int NOT NULL REFERENCES accounts(id),amount numeric(12,2) NOT NULL CHECK(amount>0),created_at timestamptz NOT NULL);
INSERT INTO transfers(from_acct,to_acct,amount,created_at) SELECT i%50+1,(i*7+3)%50+1,((i*13)%400+5)::numeric,'2024-01-01'::timestamptz+((i*90)||' minutes')::interval FROM generate_series(1,500) i WHERE i%50+1<>(i*7+3)%50+1;
CREATE TABLE transactions(id serial PRIMARY KEY,account_id int NOT NULL REFERENCES accounts(id),kind text NOT NULL,amount numeric(12,2) NOT NULL,created_at timestamptz NOT NULL);
INSERT INTO transactions(account_id,kind,amount,created_at) SELECT i%50+1,CASE WHEN i%3=0 THEN 'withdrawal' ELSE 'deposit' END,((i*17)%300+10)::numeric,'2024-01-01'::timestamptz+((i*45)||' minutes')::interval FROM generate_series(1,2000) i;
CREATE TABLE beneficiaries(id int PRIMARY KEY,account_id int NOT NULL REFERENCES accounts(id),name text NOT NULL,iban text NOT NULL);
INSERT INTO beneficiaries SELECT i,i%50+1,'Beneficiary '||i,'GB'||(1000000+i*31) FROM generate_series(1,120) i;
ANALYZE;` },
logistics: { id: 'logistics', name: 'Logistics', blurb: 'Drivers, vehicles, shipments, deliveries and a stream of tracking events.', sql: `
CREATE TABLE drivers(id int PRIMARY KEY,name text NOT NULL,licence_expires date NOT NULL);
INSERT INTO drivers SELECT i,'Driver '||i,'2025-01-01'::date+(i*13%700) FROM generate_series(1,30) i;
CREATE TABLE vehicles(id int PRIMARY KEY,plate text NOT NULL UNIQUE,capacity_kg int NOT NULL);
INSERT INTO vehicles SELECT i,'PL-'||(1000+i),(500+i*50) FROM generate_series(1,20) i;
CREATE TABLE shipments(id int PRIMARY KEY,origin text NOT NULL,destination text NOT NULL,weight_kg numeric(8,2) NOT NULL,created_at timestamptz NOT NULL);
INSERT INTO shipments SELECT i,(ARRAY['Rotterdam','Hamburg','Antwerp','Lisbon'])[i%4+1],(ARRAY['Madrid','Paris','Milan','Vienna','Prague'])[i%5+1],(10+(i*37)%900)::numeric,'2024-01-01'::timestamptz+((i*120)||' minutes')::interval FROM generate_series(1,500) i;
CREATE TABLE deliveries(id int PRIMARY KEY,shipment_id int NOT NULL REFERENCES shipments(id),driver_id int REFERENCES drivers(id),vehicle_id int REFERENCES vehicles(id),delivered_at timestamptz);
INSERT INTO deliveries SELECT i,i,i%30+1,i%20+1,CASE WHEN i%6<>0 THEN '2024-01-02'::timestamptz+((i*120+600)||' minutes')::interval END FROM generate_series(1,500) i;
CREATE TABLE tracking_events(id int PRIMARY KEY,shipment_id int NOT NULL REFERENCES shipments(id),kind text NOT NULL,at timestamptz NOT NULL);
INSERT INTO tracking_events SELECT i,i%500+1,(ARRAY['picked_up','in_transit','customs','out_for_delivery','delivered'])[i%5+1],'2024-01-01'::timestamptz+((i*37)||' minutes')::interval FROM generate_series(1,3000) i;
ANALYZE;` },
social: { id: 'social', name: 'Social network', blurb: '200 users, 1k posts, 3k comments, 5k likes, a follower graph.', sql: `
CREATE TABLE users(id int PRIMARY KEY,handle text NOT NULL UNIQUE,joined_at date NOT NULL);
INSERT INTO users SELECT i,'user'||i,'2023-01-01'::date+i FROM generate_series(1,200) i;
CREATE TABLE posts(id int PRIMARY KEY,user_id int NOT NULL REFERENCES users(id),body text NOT NULL,created_at timestamptz NOT NULL);
INSERT INTO posts SELECT i,(i*7)%200+1,'Post number '||i||' about '||(ARRAY['databases','cats','travel','postgres','coffee'])[i%5+1],'2024-01-01'::timestamptz+((i*25)||' minutes')::interval FROM generate_series(1,1000) i;
CREATE TABLE comments(id int PRIMARY KEY,post_id int NOT NULL REFERENCES posts(id),user_id int NOT NULL REFERENCES users(id),body text NOT NULL);
INSERT INTO comments SELECT i,(i*11)%1000+1,(i*13)%200+1,'Comment '||i FROM generate_series(1,3000) i;
CREATE TABLE likes(user_id int NOT NULL REFERENCES users(id),post_id int NOT NULL REFERENCES posts(id));
INSERT INTO likes SELECT i%200+1,(i*7)%1000+1 FROM generate_series(1,5000) i;
CREATE TABLE followers(follower_id int NOT NULL REFERENCES users(id),followee_id int NOT NULL REFERENCES users(id),PRIMARY KEY(follower_id,followee_id));
INSERT INTO followers SELECT i%200+1,(i*7+3)%200+1 FROM generate_series(1,1500) i WHERE i%200+1<>(i*7+3)%200+1 ON CONFLICT DO NOTHING;
ANALYZE;` },
hotel: { id: 'hotel', name: 'Hotel booking', blurb: '30 rooms, 100 guests, 300 bookings (some overlap on purpose), payments.', sql: `
CREATE TABLE rooms(id int PRIMARY KEY,number text NOT NULL,kind text NOT NULL,nightly_rate numeric(8,2) NOT NULL);
INSERT INTO rooms SELECT i,(100+i)::text,(ARRAY['single','double','suite'])[i%3+1],(60+(i%3)*40+i)::numeric FROM generate_series(1,30) i;
CREATE TABLE customers(id int PRIMARY KEY,name text NOT NULL,email text NOT NULL);
INSERT INTO customers SELECT i,'Guest '||i,'guest'||i||'@mail.test' FROM generate_series(1,100) i;
CREATE TABLE bookings(id int PRIMARY KEY,room_id int NOT NULL REFERENCES rooms(id),customer_id int NOT NULL REFERENCES customers(id),check_in date NOT NULL,check_out date NOT NULL,CHECK(check_out>check_in));
INSERT INTO bookings SELECT i,(i*7)%30+1,(i*3)%100+1,'2024-03-01'::date+((i*5)%60),'2024-03-01'::date+((i*5)%60)+(1+i%5) FROM generate_series(1,300) i;
CREATE TABLE payments(id serial PRIMARY KEY,booking_id int NOT NULL REFERENCES bookings(id),amount numeric(8,2) NOT NULL,paid_at timestamptz);
INSERT INTO payments(booking_id,amount,paid_at) SELECT b.id,r.nightly_rate*(b.check_out-b.check_in),b.check_in::timestamptz-interval '3 days' FROM bookings b JOIN rooms r ON r.id=b.room_id WHERE b.id%4<>0;
ANALYZE;` },
};
export const DATASET_LIST = Object.values(DATASETS);
/** Statements that return the shared engine to a clean state (also clears leftover roles/transactions). */
export const RESET_SQL = ['ROLLBACK', 'RESET ROLE', 'RESET ALL', 'DROP SCHEMA IF EXISTS public CASCADE', 'DROP ROLE IF EXISTS tenant_app', 'CREATE SCHEMA public', 'GRANT USAGE ON SCHEMA public TO PUBLIC', 'SET search_path TO public, ext'];
