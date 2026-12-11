CREATE DATABASE IF NOT EXISTS `estacionamiento` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `estacionamiento`;

CREATE TABLE `espacio` (
  `id_espacio` int(11) NOT NULL AUTO_INCREMENT,
  `codigo` varchar(20) NOT NULL,
  `zona` varchar(20) DEFAULT NULL,
  `tipo` varchar(20) NOT NULL,
  `estado` varchar(20) DEFAULT 'DISPONIBLE',
  PRIMARY KEY (`id_espacio`),
  UNIQUE KEY `codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `espacio` (`id_espacio`, `codigo`, `zona`, `tipo`, `estado`) VALUES
(1, 'A-01', 'Planta Baja', 'AUTO', 'OCUPADO'),
(2, 'A-02', 'Planta Baja', 'AUTO', 'DISPONIBLE'),
(3, 'C-01', 'Exterior', 'CAMIONETA', 'OCUPADO'),
(4, 'M-01', 'Sótano 1', 'MOTO', 'DISPONIBLE');

CREATE TABLE `tarifa` (
  `id_tarifa` int(11) NOT NULL AUTO_INCREMENT,
  `tipo` varchar(20) NOT NULL,
  `precio_hora` decimal(8,2) NOT NULL,
  `precio_dia_max` decimal(8,2) DEFAULT NULL,
  `estado` varchar(20) DEFAULT 'VIGENTE',
  PRIMARY KEY (`id_tarifa`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `tarifa` (`id_tarifa`, `tipo`, `precio_hora`, `precio_dia_max`, `estado`) VALUES
(1, 'AUTO', 5.00, 40.00, 'VIGENTE'),
(2, 'MOTO', 3.00, 20.00, 'VIGENTE'),
(3, 'CAMIONETA', 7.00, 50.00, 'VIGENTE');

CREATE TABLE `usuario` (
  `id_usuario` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(30) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` varchar(15) NOT NULL,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `usuario` (`id_usuario`, `username`, `password_hash`, `rol`) VALUES
(1, 'admin', 'scrypt:32768:8:1$siyO8moRGw2OijQB$2ec3afbb3a4110fa2063f702cafc82389ed7264e60e4944deb560db6b259cc13bad3c5237e1fef9085ac6e3b1466b9e16abb3ba858788455edf6b02889464433', 'ADMIN'),
(2, 'guardia', 'scrypt:32768:8:1$sb3n8G8RMR1Og1M8$d044d2882e581fd8242446984fa0960dbb14fe93b937f78f6620c0b30c232c5a1dd5da5e3796fb13936986e037c82bcf45bb5a3970fbae3d93f185fb1dc559b1', 'GUARDIA');

CREATE TABLE `vehiculo` (
  `id_vehiculo` int(11) NOT NULL AUTO_INCREMENT,
  `placa` varchar(20) NOT NULL,
  `tipo` varchar(20) NOT NULL,
  `marca` varchar(20) DEFAULT NULL,
  `modelo` varchar(20) DEFAULT NULL,
  `ci_propietario` int(11) DEFAULT NULL,
  PRIMARY KEY (`id_vehiculo`),
  UNIQUE KEY `placa` (`placa`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `vehiculo` (`id_vehiculo`, `placa`, `tipo`, `marca`, `modelo`, `ci_propietario`) VALUES
(1, 'MUSK-01', 'AUTO', 'Tesla', 'Model S', 1000001),
(2, 'MUSK-02', 'CAMIONETA', 'Tesla', 'Cybertruck', 1000001),
(3, 'ABC-123', 'AUTO', 'Toyota', 'Corolla', 4567890),
(4, 'MOT-99', 'MOTO', 'Suzuki', 'Gixxer', 7891234);

CREATE TABLE `registro` (
  `id_registro` int(11) NOT NULL AUTO_INCREMENT,
  `id_vehiculo` int(11) NOT NULL,
  `id_espacio` int(11) NOT NULL,
  `id_tarifa` int(11) NOT NULL,
  `fecha_ingreso` datetime NOT NULL,
  `fecha_salida` datetime DEFAULT NULL,
  `horas_cobradas` int(11) DEFAULT NULL,
  `importe_total` decimal(10,2) DEFAULT NULL,
  `estado` varchar(20) DEFAULT 'ACTIVO',
  PRIMARY KEY (`id_registro`),
  KEY `id_vehiculo` (`id_vehiculo`),
  KEY `id_espacio` (`id_espacio`),
  KEY `id_tarifa` (`id_tarifa`),
  CONSTRAINT `registro_ibfk_1` FOREIGN KEY (`id_vehiculo`) REFERENCES `vehiculo` (`id_vehiculo`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `registro_ibfk_2` FOREIGN KEY (`id_espacio`) REFERENCES `espacio` (`id_espacio`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `registro_ibfk_3` FOREIGN KEY (`id_tarifa`) REFERENCES `tarifa` (`id_tarifa`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `registro` (`id_registro`, `id_vehiculo`, `id_espacio`, `id_tarifa`, `fecha_ingreso`, `fecha_salida`, `horas_cobradas`, `importe_total`, `estado`) VALUES
(1, 1, 1, 1, '2026-11-25 01:14:24', NULL, NULL, NULL, 'ACTIVO'),
(2, 2, 3, 3, '2023-10-25 08:00:00', '2023-10-25 12:00:00', 4, 28.00, 'FINALIZADO'),
(3, 3, 2, 1, '2026-11-24 09:00:00', '2026-11-24 11:30:00', 3, 15.00, 'FINALIZADO'),
(4, 4, 4, 2, '2026-11-24 14:00:00', '2026-11-24 22:00:00', 8, 20.00, 'FINALIZADO'),
(5, 2, 3, 3, '2026-11-24 23:14:24', NULL, NULL, NULL, 'ACTIVO');
