--Q14
CREATE USER store_manager
    WITH PASSWORD '12345';

GRANT CONNECT ON DATABASE "route-node-js-ass1"
    TO store_manager;

GRANT SELECT, INSERT, UPDATE
    ON ALL TABLES IN SCHEMA public
    TO store_manager;

GRANT USAGE, SELECT
    ON ALL SEQUENCES IN SCHEMA public
    TO store_manager;
--Q15
REVOKE UPDATE
    ON ALL TABLES IN SCHEMA public
    FROM store_manager;
--Q16
GRANT DELETE
    ON TABLE sales
    TO store_manager;