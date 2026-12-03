create table stored_objects (
    id varchar(220) primary key,
    content_type varchar(120) not null,
    size_bytes bigint not null,
    data bytea not null
);
