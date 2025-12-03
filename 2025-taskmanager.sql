-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Gép: 127.0.0.1
-- Létrehozás ideje: 2025. Dec 01. 12:25
-- Kiszolgáló verziója: 10.4.32-MariaDB
-- PHP verzió: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Adatbázis: `2025-taskmanager`
--

-- --------------------------------------------------------

--
-- A nézet helyettes szerkezete `statistics`
-- (Lásd alább az aktuális nézetet)
--
CREATE TABLE `statistics` (
`uid` int(11)
,`openTasks` bigint(21)
,`closedTasks` bigint(21)
,`totalTasks` bigint(21)
,`minTaskLenght` bigint(7)
,`maxTaskLenght` bigint(7)
,`avgTaskLenght` decimal(10,4)
);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `tasks`
--

CREATE TABLE `tasks` (
  `id` int(11) NOT NULL,
  `userid` int(11) NOT NULL,
  `title` varchar(100) NOT NULL,
  `description` text NOT NULL,
  `start` date NOT NULL,
  `end` date NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- A tábla adatainak kiíratása `tasks`
--

INSERT INTO `tasks` (`id`, `userid`, `title`, `description`, `start`, `end`, `status`) VALUES
(1, 4, 'Weboldal fejlesz', 'Ügyfél céges weboldalának elkészítése.', '2025-01-10', '2025-03-01', 0),
(2, 4, 'Mobilapp frissítése', 'A meglévő Android/iOS alkalmazás új funkciókkal bővítése.', '2025-02-01', '2025-04-15', 0),
(3, 4, 'Kampánytervezés', 'Marketingkampány előkészítése és ütemezése.', '2025-03-05', '2025-03-30', 1),
(4, 4, 'Adatbázis migráció', 'Régi rendszer adatainak áthelyezése új szerverre.', '2025-01-20', '2025-02-05', 1),
(5, 4, 'UI redesign', 'A teljes felhasználói felület újratervezése.', '2025-04-01', '2025-06-01', 0);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(40) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- A tábla adatainak kiíratása `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`) VALUES
(4, 'Bigfoot', 'valaki@gmail.com', '123');

-- --------------------------------------------------------

--
-- Nézet szerkezete `statistics`
--
DROP TABLE IF EXISTS `statistics`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `statistics`  AS SELECT `tasks`.`userid` AS `uid`, (select count(0) from `tasks` where `tasks`.`status` = 1 and `tasks`.`userid` = `tasks`.`userid`) AS `openTasks`, (select count(0) from `tasks` where `tasks`.`status` = 0 and `tasks`.`userid` = `tasks`.`userid`) AS `closedTasks`, (select count(0) from `tasks` where `tasks`.`userid` = `tasks`.`userid`) AS `totalTasks`, (select min(to_days(`tasks`.`end`) - to_days(`tasks`.`start`)) from `tasks` where `tasks`.`userid` = `tasks`.`userid`) AS `minTaskLenght`, (select max(to_days(`tasks`.`end`) - to_days(`tasks`.`start`)) from `tasks` where `tasks`.`userid` = `tasks`.`userid`) AS `maxTaskLenght`, (select avg(to_days(`tasks`.`end`) - to_days(`tasks`.`start`)) from `tasks` where `tasks`.`userid` = `tasks`.`userid`) AS `avgTaskLenght` FROM `tasks` GROUP BY `tasks`.`userid` ;

--
-- Indexek a kiírt táblákhoz
--

--
-- A tábla indexei `tasks`
--
ALTER TABLE `tasks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `userid` (`userid`);

--
-- A tábla indexei `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`);

--
-- A kiírt táblák AUTO_INCREMENT értéke
--

--
-- AUTO_INCREMENT a táblához `tasks`
--
ALTER TABLE `tasks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT a táblához `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Megkötések a kiírt táblákhoz
--

--
-- Megkötések a táblához `tasks`
--
ALTER TABLE `tasks`
  ADD CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`userid`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
