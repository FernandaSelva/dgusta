create database Degusta;
USE Degusta;

Create table restaurante (
cnpj VARCHAR(18) primary key,
nome VARCHAR(100),
funcionamento varchar(100),
categoria VARCHAR(100),
contato varchar(100),
prato varchar(100)
 );
 
 
 create table  usuario (
 email VARCHAR(100) primary key,
 senha VARCHAR(255),
 telefone varchar(20),
 nome VARCHAR(80)
 );
 
 create table reserva (
 id_reserva int primary key auto_increment,
 email varchar(100),
 dataHora datetime,
 qtdPessoas int,
 status varchar(30),
 cnpj varchar(18),
 
 foreign key (email) references usuario(email),
 foreign key (cnpj) references restaurante(cnpj)
 );
 
 show tables;
 
 desc restaurante;
 desc usuario;
 desc reserva;
