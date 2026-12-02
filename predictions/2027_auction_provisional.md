# PROVISIONAL: IPL 2027 auction predictions for released players

Not the official pool. These are the players franchises released in November. Base prices are **estimated** from each player's last IPL price, because players pick their own base price when they register. Replaced by the real predictions once BCCI publishes the auction list.

Published 02 December 2026, before the auction on 16 December 2026. Model: LightGBM trained on IPL auctions 2008 to 2026 (see the README for how it was tested). Reasons are the biggest SHAP drivers. Confidence is low for players with little T20 data.

After the auction this file gets the actual prices and an honest look at the misses.

Money check: teams have ₹304.9 cr for 67 slots, so expect about ₹268 cr to be spent. The model's top 67 add up to ₹175 cr, so star prices are probably too low.

| # | Player | Role | Base | Predicted | Confidence | Why |
|---|---|---|---|---|---|---|
| 1 | Avesh Khan | bowler | ₹2.00 cr | **₹7.50 cr** | high | IPL strike rate (158) +58%; recent IPL matches (20) +49%; previous auction price (₹9.75 cr) +17% |
| 2 | Travis Head | batter (OS) | ₹2.00 cr | **₹7.45 cr** | high | recent IPL matches (27) +89%; IPL strike rate (170) +55%; years in T20 (14) -13% |
| 3 | Shimron Hetmyer | batter (OS) | ₹2.00 cr | **₹7.05 cr** | high | recent IPL matches (20) +44%; IPL strike rate (149) +33%; recent strike rate (168) +31% |
| 4 | Trent Boult | bowler (OS) | ₹2.00 cr | **₹6.95 cr** | high | recent IPL matches (21) +46%; previous auction price (₹12.50 cr) +21%; recent death-overs economy (9.34) +11% |
| 5 | Mitchell Starc | bowler (OS) | ₹2.00 cr | **₹6.70 cr** | high | recent IPL matches (18) +52%; previous auction price (₹11.75 cr) +25%; years in T20 (15) -13% |
| 6 | Nehal Wadhera | batter | ₹2.00 cr | **₹6.25 cr** | high | recent IPL matches (21) +43%; overseas player (no) +10%; recent IPL runs per match (21) +8% |
| 7 | Deepak Chahar | bowler | ₹2.00 cr | **₹5.95 cr** | high | recent IPL matches (22) +49%; previous auction price (₹9.25 cr) +17%; auction purse size (130) +9% |
| 8 | Pathum Nissanka | batter (OS) | ₹2.00 cr | **₹5.90 cr** | high | IPL strike rate (159) +68%; recent IPL runs per match (28) +15%; T20 matches played (137) -11% |
| 9 | Shahrukh Khan | allrounder | ₹2.00 cr | **₹5.45 cr** | high | recent IPL matches (16) +45%; career dot-ball % (18) +10%; overseas player (no) +9% |
| 10 | Matheesha Pathirana | bowler (OS) | ₹2.00 cr | **₹5.35 cr** | high | recent IPL matches (13) +42%; previous auction price (₹18.00 cr) +24%; recent batting average (3.50) +8% |
| 11 | Tushar Deshpande | bowler | ₹2.00 cr | **₹4.50 cr** | high | recent IPL matches (17) +53%; IPL strike rate (150) +31%; years in T20 (8.94) -8% |
| 12 | Mustafizur Rahman | bowler (OS) | ₹2.00 cr | **₹4.30 cr** | high | recent IPL matches (3.00) -17%; previous auction price (₹9.20 cr) +20%; recent death-overs economy (7.35) +16% |
| 13 | Jacob Bethell | allrounder (OS) | ₹2.00 cr | **₹3.90 cr** | high | recent death-overs economy (3.18) +17%; recent boundary % (20) +12%; overseas player (yes) -10% |
| 14 | Rachin Ravindra | allrounder (OS) | ₹2.00 cr | **₹3.70 cr** | high | recent death-overs economy (6.20) +17%; overseas player (yes) -9%; recent IPL runs per match (24) +9% |
| 15 | Nitish Rana | allrounder | ₹2.00 cr | **₹3.50 cr** | high | recent IPL matches (20) +48%; T20 matches played (178) -13%; years in T20 (11) -11% |
| 16 | Lockie Ferguson | bowler (OS) | ₹2.00 cr | **₹3.40 cr** | high | IPL strike rate (153) +47%; recent IPL matches (7.00) -11%; years in T20 (9.95) -9% |
| 17 | Tejasvi Singh | keeper | ₹2.00 cr | **₹3.30 cr** | low | recent IPL matches (2.00) -18%; overseas player (no) +10%; years in T20 (0.57) +9% |
| 18 | AM Ghazanfar | bowler (OS) | ₹2.00 cr | **₹3.15 cr** | high | recent IPL matches (11) +14%; recent death-overs economy (9.48) +9%; overseas player (yes) -7% |
| 19 | Spencer Johnson | bowler (OS) | ₹2.00 cr | **₹3.15 cr** | high | recent death-overs economy (9.57) +9%; recent IPL matches (7.00) -8%; overseas player (yes) -7% |
| 20 | Navdeep Saini | bowler | ₹2.00 cr | **₹3.10 cr** | high | recent IPL matches (1.00) -19%; years in T20 (11) -9%; overseas player (no) +6% |
| 21 | Prashant Veer | allrounder | ₹2.00 cr | **₹3.10 cr** | high | previous auction price (₹14.20 cr) +20%; recent IPL matches (6.00) -14%; overseas player (no) +7% |
| 22 | Gerald Coetzee | bowler (OS) | ₹2.00 cr | **₹2.85 cr** | high | recent IPL matches (4.00) -17%; recent boundary % (19) +7%; overseas player (yes) -5% |
| 23 | Chris Lynn | batter (OS) | ₹2.00 cr | **₹2.85 cr** | high | recent strike rate (168) +37%; recent IPL matches (0.00) -20%; years in T20 (15) -17% |
| 24 | Mangesh Yadav | allrounder | ₹2.00 cr | **₹2.60 cr** | low | recent IPL matches (no data) -19%; previous auction price (₹5.20 cr) +11%; overseas player (no) +8% |
| 25 | David Warner | batter (OS) | ₹2.00 cr | **₹2.50 cr** | high | recent IPL matches (0.00) -20%; years in T20 (18) -18%; previous auction price (₹6.25 cr) +11% |
| 26 | Anrich Nortje | bowler (OS) | ₹2.00 cr | **₹2.35 cr** | high | recent IPL matches (3.00) -19%; auction purse size (130) +8%; T20 matches played (134) -7% |
| 27 | Adam Milne | bowler (OS) | ₹2.00 cr | **₹2.30 cr** | high | recent IPL matches (1.00) -21%; years in T20 (16) -15%; recent wickets per match (1.35) +13% |
| 28 | Wanindu Hasaranga | allrounder (OS) | ₹2.00 cr | **₹2.25 cr** | high | recent IPL matches (11) +11%; years in T20 (9.10) -8%; T20 matches played (228) -8% |
| 29 | Matt Henry | bowler (OS) | ₹2.00 cr | **₹2.20 cr** | high | recent IPL matches (3.00) -19%; recent wickets per match (1.30) +8%; IPL economy (12) -8% |
| 30 | Steve Smith | batter (OS) | ₹2.00 cr | **₹2.05 cr** | high | recent IPL matches (0.00) -20%; years in T20 (17) -20%; T20 matches played (232) -8% |
| 31 | Jake Fraser-McGurk | batter (OS) | ₹75 L | **₹2.05 cr** | high | IPL strike rate (199) +69%; previous auction price (₹9.00 cr) +23%; recent IPL matches (6.00) -15% |
| 32 | Ben Duckett | keeper (OS) | ₹2.00 cr | **₹2.00 cr** | high | recent IPL matches (0.00) -20%; T20 matches played (159) -13%; recent strike rate (160) +7% |
| 33 | Ottniel Baartman | bowler (OS) | ₹1.50 cr | **₹2.00 cr** | high | recent IPL matches (0.00) -22%; recent death-overs economy (9.05) +10%; career boundary % (3.23) -6% |
| 34 | Abishek Porel | keeper | ₹30 L | **₹2.00 cr** | high | recent IPL matches (17) +99%; recent IPL runs per match (24) +21%; recent T20 matches (23) +14% |
| 35 | Mahipal Lomror | allrounder | ₹1.50 cr | **₹1.90 cr** | high | recent IPL matches (0.00) -23%; years in T20 (8.94) -10%; overseas player (no) +7% |
| 36 | Ajinkya Rahane | batter | ₹75 L | **₹1.90 cr** | high | recent IPL matches (26) +113%; years in T20 (19) -23%; recent IPL runs per match (28) +18% |
| 37 | Kwena Maphaka | bowler (OS) | ₹1.50 cr | **₹1.75 cr** | high | recent IPL matches (2.00) -22%; IPL economy (13) -8%; recent strike rate (84) +6% |
| 38 | Rilee Rossouw | batter (OS) | ₹75 L | **₹1.75 cr** | high | IPL strike rate (154) +60%; recent IPL matches (0.00) -21%; previous auction price (₹8.00 cr) +15% |
| 39 | Nahid Rana | bowler (OS) | ₹1.50 cr | **₹1.70 cr** | high | recent IPL matches (0.00) -22%; career boundary % (0.00) -8%; auction purse size (130) +7% |
| 40 | Matthew Short | allrounder (OS) | ₹1.50 cr | **₹1.50 cr** | high | recent IPL matches (3.00) -23%; T20 matches played (155) -12%; recent boundary % (19) +9% |
| 41 | Sam Harper | batter (OS) | ₹1.50 cr | **₹1.50 cr** | high | recent IPL matches (0.00) -23%; T20 matches played (111) -11%; years in T20 (9.95) -8% |
| 42 | Jaydev Unadkat | bowler | ₹1.00 cr | **₹1.45 cr** | high | years in T20 (17) -23%; recent IPL matches (11) +24%; recent death-overs economy (6.89) +22% |
| 43 | Duan Jansen | bowler (OS) | ₹1.00 cr | **₹1.35 cr** | high | recent IPL matches (0.00) -23%; recent strike rate (140) +9%; overseas player (yes) -6% |
| 44 | Naman Tiwari | bowler | ₹1.00 cr | **₹1.25 cr** | low | recent IPL matches (no data) -17%; overseas player (no) +10%; auction purse size (130) +4% |
| 45 | Joel Davies | batter (OS) | ₹1.00 cr | **₹1.25 cr** | high | recent IPL matches (0.00) -22%; overseas player (yes) -8%; recent death-overs economy (10) +8% |
| 46 | Tabraiz Shamsi | bowler (OS) | ₹1.00 cr | **₹1.25 cr** | high | recent IPL matches (0.00) -23%; recent death-overs economy (6.00) +25%; auction purse size (130) +11% |
| 47 | Akash Madhwal | bowler | ₹1.00 cr | **₹1.20 cr** | high | recent IPL matches (4.00) -21%; overseas player (no) +9%; recent batting average (4.00) +7% |
| 48 | Jonny Bairstow | batter (OS) | ₹1.00 cr | **₹1.20 cr** | high | recent IPL matches (2.00) -22%; recent IPL runs per match (42) +22%; years in T20 (15) -18% |
| 49 | Saqib Mahmood | bowler (OS) | ₹1.00 cr | **₹1.20 cr** | high | recent IPL matches (0.00) -23%; recent death-overs economy (9.29) +10%; recent wickets per match (1.73) +6% |
| 50 | Karun Nair | batter | ₹50 L | **₹1.20 cr** | high | recent IPL matches (10) +35%; years in T20 (14) -11%; T20 matches played (128) -10% |
| 51 | Ashton Turner | batter (OS) | ₹1.00 cr | **₹1.15 cr** | high | recent IPL matches (0.00) -24%; recent death-overs economy (6.43) +24%; recent boundary % (19) +10% |
| 52 | Shai Hope | batter (OS) | ₹1.00 cr | **₹1.15 cr** | high | IPL strike rate (150) +34%; recent IPL matches (0.00) -23%; years in T20 (11) -9% |
| 53 | Dushmantha Chameera | bowler (OS) | ₹75 L | **₹1.15 cr** | high | auction purse size (130) +10%; years in T20 (11) -7%; recent strike rate (56) +8% |
| 54 | Devon Conway | batter (OS) | ₹75 L | **₹1.15 cr** | high | recent IPL matches (6.00) -16%; recent IPL runs per match (26) +15%; T20 matches played (141) -10% |
| 55 | Adam Zampa | bowler (OS) | ₹1.00 cr | **₹1.05 cr** | high | recent IPL matches (2.00) -22%; recent powerplay economy (5.10) +11%; years in T20 (14) -9% |
| 56 | Prenelan Subrayen | bowler (OS) | ₹1.00 cr | **₹1.05 cr** | high | recent IPL matches (0.00) -22%; overseas player (yes) -6%; auction purse size (130) +5% |
| 57 | Atharva Taide | batter | ₹75 L | **₹1.05 cr** | high | recent IPL matches (1.00) -21%; recent strike rate (155) +9%; years in T20 (7.81) -7% |
| 58 | Akash Deep | bowler | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (6.00) -17%; overseas player (no) +9%; IPL economy (12) -8% |
| 59 | Kusal Mendis | batter (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (1.00) -24%; T20 matches played (179) -12%; years in T20 (10) -9% |
| 60 | James Vince | batter (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (0.00) -24%; recent death-overs strike rate (208) +8%; overseas player (yes) -7% |
| 61 | Matt Renshaw | batter (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (0.00) -23%; T20 matches played (98) -8%; years in T20 (8.88) -7% |
| 62 | Richard Ngarava | bowler (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (0.00) -24%; T20I matches (87) +7%; recent death-overs economy (9.28) +7% |
| 63 | Mehedi Hasan | bowler (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (0.00) -25%; T20 matches played (173) -8%; T20I matches (75) +6% |
| 64 | Rassie van der Dussen | batter (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (0.00) -22%; T20 matches played (123) -7%; overseas player (yes) -6% |
| 65 | Mark Chapman | batter (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (0.00) -24%; recent boundary % (19) +10%; T20 matches played (120) -7% |
| 66 | Nic Maddinson | batter (OS) | ₹1.00 cr | **₹1.00 cr** | medium | recent IPL matches (0.00) -22%; years in T20 (15) -20%; T20 matches played (132) -9% |
| 67 | Towhid Hridoy | batter (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (0.00) -24%; T20 matches played (131) -9%; overseas player (yes) -8% |
| 68 | Adil Rashid | bowler (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (0.00) -24%; years in T20 (18) -15%; recent wickets per match (1.30) +10% |
| 69 | Daryl Mitchell | batter (OS) | ₹75 L | **₹95 L** | high | previous auction price (₹14.00 cr) +29%; recent IPL matches (0.00) -22%; recent death-overs economy (13) +10% |
| 70 | Luke Wood | bowler (OS) | ₹75 L | **₹90 L** | high | recent IPL matches (0.00) -24%; recent T20 matches (46) +8%; auction purse size (130) +8% |
| 71 | Rehan Ahmed | allrounder (OS) | ₹75 L | **₹90 L** | high | recent IPL matches (0.00) -23%; recent death-overs economy (9.71) +8%; overseas player (yes) -7% |
| 72 | Sam Billings | batter (OS) | ₹75 L | **₹90 L** | high | recent IPL matches (0.00) -23%; recent death-overs strike rate (200) +8%; auction purse size (130) +6% |
| 73 | Riley Meredith | bowler (OS) | ₹75 L | **₹90 L** | high | recent IPL matches (0.00) -25%; auction purse size (130) +10%; recent death-overs economy (9.03) +8% |
| 74 | Abdul Gaffar Saqlain | bowler (OS) | ₹75 L | **₹90 L** | high | recent IPL matches (0.00) -22%; recent death-overs economy (6.99) +23%; overseas player (yes) -9% |
| 75 | Colin Munro | batter (OS) | ₹75 L | **₹90 L** | high | recent IPL matches (0.00) -23%; years in T20 (14) -14%; recent boundary % (19) +11% |
| 76 | Ravi Singh | keeper | ₹75 L | **₹85 L** | low | recent IPL matches (1.00) -23%; overseas player (no) +11%; years in T20 (0.58) +9% |
| 77 | Zak Foulkes | allrounder (OS) | ₹75 L | **₹85 L** | high | recent IPL matches (0.00) -21%; overseas player (yes) -6%; recent death-overs economy (9.36) +7% |
| 78 | Dian Forrester | allrounder (OS) | ₹75 L | **₹85 L** | high | recent IPL matches (0.00) -23%; overseas player (yes) -8%; years in T20 (0.97) +6% |
| 79 | Shoriful Islam | bowler (OS) | ₹75 L | **₹85 L** | high | recent IPL matches (0.00) -23%; T20I matches (57) +9%; auction purse size (130) +8% |
| 80 | Keshav Maharaj | bowler (OS) | ₹75 L | **₹80 L** | high | recent IPL matches (0.00) -22%; recent death-overs economy (6.22) +26%; overseas player (yes) -7% |
| 81 | Kusal Perera | batter (OS) | ₹75 L | **₹80 L** | high | recent IPL matches (0.00) -23%; years in T20 (14) -12%; T20 matches played (172) -7% |
| 82 | Josh Philippe | batter (OS) | ₹75 L | **₹80 L** | high | recent IPL matches (0.00) -23%; recent boundary % (19) +9%; T20 matches played (154) -8% |
| 83 | Richard Gleeson | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -24%; auction purse size (130) +9%; recent death-overs economy (9.13) +8% |
| 84 | Ishant Sharma | bowler | ₹75 L | **₹75 L** | high | years in T20 (19) -22%; T20 matches played (154) -10%; IPL matches (117) -7% |
| 85 | Connor Esterhuizen | keeper (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; overseas player (yes) -7%; recent death-overs strike rate (230) +6% |
| 86 | Blessing Muzarabani | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (2.00) -22%; recent IPL wickets per match (2.00) +8%; overseas player (yes) -7% |
| 87 | Rahul Tripathi | batter | ₹75 L | **₹75 L** | high | recent IPL matches (5.00) -20%; years in T20 (11) -12%; T20 matches played (134) -9% |
| 88 | Umran Malik | bowler | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; overseas player (no) +7%; recent death-overs economy (no data) -5% |
| 89 | Kamindu Mendis | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (5.00) -22%; overseas player (yes) -8%; years in T20 (8.14) -7% |
| 90 | Dishan Madushanka | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -23%; career boundary % (4.76) -8%; recent death-overs economy (9.89) +8% |
| 91 | Shivam Mavi | bowler | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -22%; overseas player (no) +7%; years in T20 (8.67) -6% |
| 92 | David Payne | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (2.00) -22%; T20 matches played (172) -8%; recent death-overs economy (9.37) +8% |
| 93 | Kuldeep Sen | bowler | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -21%; time since last match (974) -8%; auction purse size (130) +7% |
| 94 | Mitchell Owen | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -23%; overseas player (yes) -9%; recent strike rate (190) -8% |
| 95 | Matthew Breetzke | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -22%; overseas player (yes) -8%; auction purse size (130) +6% |
| 96 | George Linde | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (3.00) -21%; T20 matches played (135) -11%; overseas player (yes) -7% |
| 97 | Mohammad Saifuddin | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -24%; years in T20 (10) -6%; recent death-overs economy (8.03) +7% |
| 98 | Reeza Hendricks | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -24%; T20 matches played (158) -9%; auction purse size (130) +6% |
| 99 | Chris Green | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -24%; recent death-overs economy (10) +7%; auction purse size (130) +7% |
| 100 | Liam Dawson | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; T20 matches played (252) -8%; recent death-overs economy (7.94) +6% |
| 101 | Senuran Muthusamy | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -21%; overseas player (yes) -6%; recent strike rate (96) -5% |
| 102 | Jason Roy | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -22%; years in T20 (15) -18%; overseas player (yes) -7% |
| 103 | Tom Latham | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -20%; years in T20 (14) -13%; auction purse size (130) +7% |
| 104 | Cameron Boyce | bowler (OS) | ₹75 L | **₹75 L** | medium | recent IPL matches (0.00) -21%; years in T20 (14) -13%; auction purse size (130) +5% |
| 105 | Ben McDermott | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; T20 matches played (216) -8%; recent death-overs strike rate (210) +7% |
| 106 | Nasum Ahmed | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; recent death-overs economy (4.78) +28%; years in T20 (11) -6% |
| 107 | Roston Chase | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; T20 matches played (150) -10%; overseas player (yes) -6% |
| 108 | Taskin Ahmed | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -24%; T20I matches (82) +8%; years in T20 (14) -7% |
| 109 | Lewis Gregory | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -24%; T20 matches played (202) -9%; recent boundary % (19) +8% |
| 110 | Kane Williamson | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -21%; years in T20 (15) -21%; T20I matches (88) +8% |
| 111 | Aaron Hardie | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -24%; recent death-overs economy (9.85) +10%; overseas player (yes) -8% |
| 112 | Chamika Karunaratne | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; overseas player (yes) -7%; career economy (9.01) +6% |
| 113 | Dinesh Chandimal | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; years in T20 (17) -18%; T20I matches (61) +9% |
| 114 | Tanzid Hasan | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -22%; overseas player (yes) -8%; auction purse size (130) +7% |
| 115 | Gudakesh Motie | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; overseas player (yes) -6%; recent death-overs economy (9.18) +6% |
| 116 | Bevon Jacobs | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -22%; overseas player (yes) -7%; auction purse size (130) +5% |
| 117 | Alex Hales | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; years in T20 (15) -19%; overseas player (yes) -7% |
| 118 | Tom Curran | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -24%; IPL economy (11) -9%; recent T20 matches (55) +7% |
| 119 | Nikhil Chaudhary | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -22%; recent death-overs economy (8.00) +10%; auction purse size (130) +6% |
| 120 | Sikandar Raza | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -24%; T20 matches played (306) -6%; overseas player (yes) -6% |
| 121 | Kumar Kartikeya | bowler | ₹50 L | **₹75 L** | high | recent death-overs economy (4.40) +34%; recent IPL matches (4.00) -19%; career boundary % (2.70) -10% |
| 122 | Robin Minz | batter | ₹50 L | **₹70 L** | low | recent IPL matches (4.00) -18%; auction purse size (130) +7%; overseas player (no) +6% |
| 123 | Swapnil Singh | allrounder | ₹50 L | **₹50 L** | high | recent IPL matches (0.00) -20%; years in T20 (11) -10%; role scarcity in pool (no) +4% |
| 124 | Lalit Yadav | batter | ₹50 L | **₹50 L** | high | recent IPL matches (0.00) -22%; years in T20 (8.93) -11%; overseas player (no) +7% |
| 125 | Aryaman Singh | bowler | ₹30 L | **₹50 L** | low | recent death-overs economy (4.63) +49%; recent IPL matches (0.00) -19%; career batting average (3.00) +8% |
| 126 | Sahil Parakh | batter | ₹30 L | **₹45 L** | high | recent IPL matches (4.00) -11%; IPL strike rate (139) +12%; years in T20 (0.64) +11% |
| 127 | Kunal Singh Rathore | batter | ₹30 L | **₹45 L** | low | recent strike rate (166) +33%; recent IPL matches (1.00) -20%; recent death-overs strike rate (190) +8% |
| 128 | Aman Khan | allrounder | ₹30 L | **₹40 L** | high | recent IPL matches (0.00) -21%; recent death-overs economy (8.43) +10%; overseas player (no) +8% |
| 129 | Sayan Ghosh | bowler | ₹30 L | **₹40 L** | medium | recent death-overs economy (4.57) +50%; recent IPL matches (0.00) -19%; recent wickets per match (1.83) +10% |
| 130 | Satyanarayana Raju | bowler | ₹30 L | **₹40 L** | low | recent IPL matches (2.00) -14%; recent death-overs economy (8.96) +8%; overseas player (no) +5% |
| 131 | Rohit Kumar | bowler | ₹30 L | **₹40 L** | low | recent death-overs economy (7.33) +36%; recent IPL matches (0.00) -19%; career batting average (2.00) +8% |
| 132 | Chetan Sakariya | bowler | ₹30 L | **₹40 L** | high | recent death-overs economy (6.25) +44%; recent IPL matches (1.00) -19%; career batting average (3.71) +8% |
| 133 | Arshin Kulkarni | allrounder | ₹30 L | **₹35 L** | medium | recent IPL matches (2.00) -14%; auction purse size (130) +5%; overseas player (no) +5% |
| 134 | Danish Malewar | batter | ₹30 L | **₹35 L** | low | recent IPL matches (2.00) -14%; years in T20 (0.66) +12%; recent strike rate (148) +7% |
| 135 | Krish Bhagat | allrounder | ₹30 L | **₹35 L** | low | recent IPL matches (3.00) -14%; years in T20 (0.66) +8%; recent death-overs economy (8.91) +6% |
| 136 | Manisankar Murasingh | allrounder | ₹30 L | **₹35 L** | medium | recent IPL matches (0.00) -21%; recent wickets per match (2.17) +11%; recent death-overs economy (8.62) +7% |
| 137 | Himmat Singh | batter | ₹30 L | **₹35 L** | high | recent IPL matches (5.00) -13%; years in T20 (8.93) -12%; recent IPL runs per match (18) +9% |
| 138 | Vijay Shankar | batter | ₹30 L | **₹35 L** | high | recent IPL runs per match (24) +16%; recent IPL matches (5.00) -13%; years in T20 (13) -9% |
| 139 | Umesh Yadav | bowler | ₹30 L | **₹35 L** | high | recent death-overs economy (7.50) +24%; years in T20 (17) -19%; recent IPL matches (0.00) -19% |
| 140 | Prerak Mankad | batter | ₹30 L | **₹35 L** | high | recent IPL matches (0.00) -20%; recent runs per match (20) +7%; years in T20 (11) -6% |
| 141 | Simarjeet Singh | bowler | ₹30 L | **₹35 L** | high | recent IPL matches (4.00) -12%; career batting average (3.00) +10%; years in T20 (7.10) -8% |
| 142 | Satvik Deswal | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -19%; overseas player (no) +5%; auction purse size (130) +4% |
| 143 | Vihaan Malhotra | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +7%; recent strike rate (157) +7% |
| 144 | Kulwant Khejroliya | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (2.00) -15%; years in T20 (8.93) -10%; IPL economy (11) -7% |
| 145 | Daksh Kamra | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -19%; overseas player (no) +5%; auction purse size (130) +4% |
| 146 | Luvinith Sisodia | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +6%; recent strike rate (155) +6% |
| 147 | Onkar Tarmale | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +5% |
| 148 | Amit Kumar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +5% |
| 149 | Yudhvir Singh | allrounder | ₹30 L | **₹30 L** | high | recent IPL matches (4.00) -13%; IPL economy (11) -9%; years in T20 (7.09) -7% |
| 150 | Vignesh Puthur | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (5.00) -12%; career batting average (0.00) +8%; recent death-overs economy (no data) -6% |
| 151 | Emanjot Chahal | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; career batting average (0.00) +13%; auction purse size (130) +6% |
| 152 | Pyla Avinash | batter | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; recent death-overs economy (no data) -5%; overseas player (no) +5% |
| 153 | Praveen Dubey | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (1.00) -20%; years in T20 (8.94) -10%; recent strike rate (144) +7% |
| 154 | Vishal Nishad | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -19%; overseas player (no) +5%; auction purse size (130) +4% |
| 155 | Ajay Mandal | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -21%; recent strike rate (164) +9%; years in T20 (8.94) -8% |
| 156 | Atharva Ankolekar | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; overseas player (no) +5%; recent death-overs economy (no data) -4% |
| 157 | Mohammed Izhar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; career batting average (1.00) +7%; overseas player (no) +5% |
| 158 | Mayank Markande | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (3.00) -14%; years in T20 (8.92) -11%; recent T20 matches (3.00) -5% |
| 159 | Mayank Rawat | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +5%; auction purse size (130) +4% |
| 160 | Ruchit Ahir | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +5%; auction purse size (130) +4% |
| 161 | Kuldip Yadav | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; career batting average (1.00) +6%; overseas player (no) +5% |
| 162 | Macneil Noronha | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 163 | Vikalp Tiwari | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; recent strike rate (204) -7%; role scarcity in pool (no) -6% |
| 164 | Yash Dhull | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; recent strike rate (188) -9%; recent death-overs strike rate (296) +8% |
| 165 | Rongsen Jonathan | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; recent death-overs strike rate (195) +9%; overseas player (no) +6% |
| 166 | Ankit Kumar | batter | ₹30 L | **₹30 L** | medium | recent strike rate (175) +34%; recent IPL matches (0.00) -19%; auction purse size (130) +6% |
| 167 | Mohammed Azharuddeen | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent strike rate (182) -8%; years in T20 (11) -7% |
| 168 | Rohan Kunnummal | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent strike rate (164) +7%; auction purse size (130) +6% |
| 169 | Aarav Mahajan | batter | ₹30 L | **₹30 L** | low | recent strike rate (164) +32%; recent IPL matches (0.00) -19%; overseas player (no) +7% |
| 170 | Suraj Vashisht | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; career batting average (56) -6%; overseas player (no) +5% |
| 171 | Shivalik Sharma | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; overseas player (no) +6%; role scarcity in pool (no) -6% |
| 172 | Yashvardhan Dalal | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent death-overs strike rate (223) +9%; overseas player (no) +7% |
| 173 | Deepraj Gaonkar | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -21%; career dot-ball % (23) +9%; recent death-overs strike rate (207) +7% |
| 174 | Salman Nizar | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; years in T20 (8.94) -7%; auction purse size (130) +6% |
| 175 | Ashwin Hebbar | batter | ₹30 L | **₹30 L** | medium | recent strike rate (172) +32%; recent IPL matches (0.00) -20%; recent death-overs strike rate (192) +7% |
| 176 | Karan Lal | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent strike rate (189) -9%; overseas player (no) +6% |
| 177 | Amandeep Khare | batter | ₹30 L | **₹30 L** | medium | recent strike rate (172) +34%; recent IPL matches (0.00) -19%; years in T20 (8.94) -7% |
| 178 | Abhimanyu Easwaran | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; auction purse size (130) +6%; recent death-overs economy (no data) -5% |
| 179 | Bipin Saurabh | batter | ₹30 L | **₹30 L** | medium | recent strike rate (173) +33%; recent IPL matches (0.00) -19%; overseas player (no) +6% |
| 180 | Pukhraj Mann | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; recent strike rate (155) +7%; overseas player (no) +5% |
| 181 | Qamran Iqbal | batter | ₹30 L | **₹30 L** | medium | recent strike rate (168) +34%; recent IPL matches (0.00) -19%; overseas player (no) +6% |
| 182 | Aryan Juyal | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; recent death-overs strike rate (207) +8%; overseas player (no) +7% |
| 183 | M. D. Nidheesh | bowler | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; recent death-overs economy (10) +7%; recent wickets per match (2.33) +6% |
| 184 | Shivam Bhambri | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent death-overs economy (no data) -5%; recent strike rate (142) +5% |
| 185 | Shashwat Rawat | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; recent strike rate (158) +6%; overseas player (no) +6% |
| 186 | Pradipta Pramanik | bowler | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; recent wickets per match (1.33) +8%; auction purse size (130) +5% |
| 187 | Arun Bamal | bowler | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; career economy (5.60) +6%; years in T20 (8.94) -5% |
| 188 | Josiah Momin | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; overseas player (no) +5%; recent death-overs economy (no data) -5% |
| 189 | Abhijeet Tomar | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; years in T20 (8.94) -8%; recent strike rate (158) +7% |
| 190 | Kawalpreet Singh | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; overseas player (no) +5%; recent strike rate (141) +5% |
| 191 | Mohit Ahlawat | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; recent death-overs strike rate (215) +7%; recent strike rate (146) +6% |
| 192 | Shubham Khajuria | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent strike rate (155) +7%; years in T20 (11) -6% |
| 193 | Arjun Azad | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; recent strike rate (159) +7%; overseas player (no) +6% |
| 194 | Bhagmender Lather | bowler | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; overs bowled per match (3.00) +9%; recent death-overs economy (no data) -5% |
| 195 | Yuvraj Chaudhary | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; auction purse size (130) +6%; recent strike rate (146) +5% |
| 196 | Gaurav Choudhary | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; overseas player (no) +6%; recent strike rate (154) +6% |
| 197 | Parameeswaran Sivaraman | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; recent strike rate (162) +8%; overseas player (no) +6% |
| 198 | Badal Rawat | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent wickets per match (1.33) +7%; career batting average (2.00) +7% |
| 199 | Ayush Jamwal | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; recent boundary % (25) -7%; overseas player (no) +6% |
| 200 | Utkarsh Singh | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent strike rate (141) +6%; recent death-overs economy (no data) -6% |
| 201 | Anmolpreet Singh | batter | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -19%; years in T20 (8.93) -8%; auction purse size (130) +6% |
| 202 | Karthik B Nair | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent death-overs economy (no data) -5%; overseas player (no) +5% |
| 203 | Ekant Sen | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; auction purse size (130) +6%; recent strike rate (132) +5% |
| 204 | Vishwanath Singh | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; career dot-ball % (25) +9%; years in T20 (11) -6% |
| 205 | Kunal Chandela | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; recent death-overs strike rate (206) +8%; overseas player (no) +6% |
| 206 | Subhranshu Senapati | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; years in T20 (8.94) -6%; auction purse size (130) +6% |
| 207 | Denish Das | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent strike rate (147) +6%; auction purse size (130) +5% |
| 208 | Hardik Tamore | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; recent strike rate (143) +5%; recent death-overs economy (no data) -5% |
| 209 | Shaik Rasheed | batter | ₹30 L | **₹30 L** | high | recent IPL matches (5.00) -12%; recent T20 matches (9.00) -5%; recent runs per match (27) +5% |
| 210 | Shivam Shukla | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; career batting average (4.00) +7%; overseas player (no) +5% |
| 211 | Suraj Kashyap | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent death-overs economy (no data) -5%; overseas player (no) +4% |
| 212 | Saahil Jain | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; years in T20 (11) -6%; recent strike rate (140) +6% |
| 213 | Altamish Ashraf | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; overseas player (no) +5%; auction purse size (130) +4% |
| 214 | Raj Biswa | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; career dot-ball % (24) +8%; recent death-overs economy (no data) -5% |
| 215 | Jayant Lakhan | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; recent death-overs economy (no data) -5%; overseas player (no) +5% |
| 216 | Avneesh Sudha | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; role scarcity in pool (no) +5%; recent runs per match (24) +5% |
| 217 | Rahul Batham | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent death-overs economy (no data) -5%; overseas player (no) +5% |
| 218 | Karn Sharma | bowler | ₹30 L | **₹30 L** | high | years in T20 (18) -19%; recent IPL matches (5.00) -14%; recent IPL wickets per match (1.40) +7% |
| 219 | KM Asif | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -20%; years in T20 (8.93) -7%; career batting average (1.00) +7% |
| 220 | Zubair Ali | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent death-overs economy (13) +5%; overseas player (no) +5% |
| 221 | Manender Singh | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; years in T20 (11) -6%; recent death-overs economy (no data) -5% |
| 222 | Mayank Agarwal | batter | ₹30 L | **₹30 L** | high | years in T20 (16) -21%; previous auction price (₹8.25 cr) +20%; recent IPL matches (4.00) -13% |
| 223 | Jagjit Singh | bowler | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; recent death-overs economy (10) +5%; overseas player (no) +5% |
| 224 | Upendra Yadav | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; auction purse size (130) +6%; recent death-overs economy (no data) -5% |
| 225 | Langlonyamba M | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent death-overs economy (no data) -5%; auction purse size (130) +5% |
| 226 | Jiwanjot Singh | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; years in T20 (11) -6%; recent death-overs economy (no data) -6% |
| 227 | Yawer Hassan | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; recent death-overs strike rate (100) +7%; recent death-overs economy (no data) -5% |
| 228 | Techi Doria | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; career dot-ball % (24) +9%; role scarcity in pool (no) +6% |
| 229 | Mandeep Singh | batter | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -19%; years in T20 (17) -18%; T20 matches played (146) -7% |
| 230 | Manan Vohra | batter | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -19%; auction purse size (130) +6%; IPL strike rate (131) +6% |
| 231 | Sibsankar Roy | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; years in T20 (11) -7%; recent death-overs economy (no data) -5% |
| 232 | Mrinmoy Dutta | bowler | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; career batting average (2.67) +11%; years in T20 (11) -5% |
| 233 | Ricky Bhui | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; years in T20 (8.94) -7%; auction purse size (130) +7% |
| 234 | Karan Sharma | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent death-overs economy (no data) -5%; overseas player (no) +4% |
| 235 | Mayank Kumar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +5%; recent death-overs economy (no data) -4% |
| 236 | Deepak Hooda | batter | ₹30 L | **₹30 L** | high | years in T20 (12) -11%; recent IPL matches (6.00) -10%; T20 matches played (166) -8% |
