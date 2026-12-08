# IPL 2027 auction: predicted prices

Published 08 December 2026, before the auction on 16 December 2026. Model: LightGBM trained on IPL auctions 2008 to 2026 (see the README for how it was tested). Reasons are the biggest SHAP drivers. Confidence is low for players with little T20 data.

After the auction this file gets the actual prices and an honest look at the misses.

Money check: teams have ₹304.9 cr for 67 slots, so expect about ₹268 cr to be spent. The model's top 67 add up to ₹147 cr, so star prices are probably too low.

| # | Player | Role | Base | Predicted | Confidence | Why |
|---|---|---|---|---|---|---|
| 1 | Avesh Khan | bowler | ₹2.00 cr | **₹7.95 cr** | high | IPL strike rate (158) +59%; recent IPL matches (20) +49%; previous auction price (₹9.75 cr) +17% |
| 2 | Trent Boult | bowler (OS) | ₹2.00 cr | **₹7.40 cr** | high | recent IPL matches (21) +46%; previous auction price (₹12.50 cr) +21%; recent death-overs economy (9.34) +11% |
| 3 | Shimron Hetmyer | batter (OS) | ₹2.00 cr | **₹6.25 cr** | high | recent IPL matches (20) +45%; recent strike rate (168) +33%; IPL strike rate (149) +32% |
| 4 | Deepak Chahar | bowler | ₹2.00 cr | **₹6.20 cr** | high | recent IPL matches (22) +49%; previous auction price (₹9.25 cr) +17%; auction purse size (130) +9% |
| 5 | Matheesha Pathirana | bowler (OS) | ₹2.00 cr | **₹5.25 cr** | high | recent IPL matches (13) +42%; previous auction price (₹18.00 cr) +24%; recent batting average (3.50) +8% |
| 6 | Jake Fraser-McGurk | batter (OS) | ₹2.00 cr | **₹4.50 cr** | high | IPL strike rate (199) +65%; previous auction price (₹9.00 cr) +18%; recent IPL matches (6.00) -14% |
| 7 | Sonny Baker | bowler (OS) | ₹2.00 cr | **₹3.60 cr** | high | recent IPL matches (0.00) -20%; recent death-overs economy (8.23) +10%; overs bowled per match (3.87) +7% |
| 8 | Rachin Ravindra | allrounder (OS) | ₹2.00 cr | **₹3.50 cr** | high | recent death-overs economy (6.20) +17%; overseas player (yes) -8%; recent IPL runs per match (24) +9% |
| 9 | Spencer Johnson | bowler (OS) | ₹2.00 cr | **₹3.25 cr** | high | recent death-overs economy (9.57) +9%; recent IPL matches (7.00) -8%; overseas player (yes) -7% |
| 10 | Pathum Nissanka | batter (OS) | ₹75 L | **₹3.25 cr** | high | IPL strike rate (159) +68%; recent IPL matches (10) +34%; recent IPL runs per match (28) +15% |
| 11 | Mahli Beardman | bowler (OS) | ₹2.00 cr | **₹3.00 cr** | high | recent death-overs economy (7.18) +22%; recent IPL matches (0.00) -18%; overseas player (yes) -6% |
| 12 | Ben Stokes | allrounder (OS) | ₹2.00 cr | **₹2.90 cr** | high | previous auction price (₹16.25 cr) +32%; recent IPL matches (0.00) -18%; years in T20 (15) -15% |
| 13 | Gerald Coetzee | bowler (OS) | ₹2.00 cr | **₹2.90 cr** | high | recent IPL matches (4.00) -17%; recent boundary % (19) +7%; overseas player (yes) -5% |
| 14 | Fazalhaq Farooqi | bowler (OS) | ₹2.00 cr | **₹2.85 cr** | high | recent IPL matches (5.00) -18%; auction purse size (130) +8%; overseas player (yes) -7% |
| 15 | Daryl Mitchell | batter (OS) | ₹2.00 cr | **₹2.80 cr** | high | recent IPL matches (0.00) -20%; previous auction price (₹14.00 cr) +24%; T20 matches played (154) -10% |
| 16 | Abishek Porel | keeper | ₹40 L | **₹2.80 cr** | high | recent IPL matches (17) +82%; recent IPL runs per match (24) +20%; pool size (282) +12% |
| 17 | Tushar Deshpande | bowler | ₹1.00 cr | **₹2.65 cr** | high | recent IPL matches (17) +76%; IPL strike rate (150) +33%; years in T20 (8.94) -10% |
| 18 | Anrich Nortje | bowler (OS) | ₹2.00 cr | **₹2.50 cr** | high | recent IPL matches (3.00) -19%; auction purse size (130) +8%; overseas player (yes) -6% |
| 19 | Shai Hope | keeper (OS) | ₹2.00 cr | **₹2.30 cr** | high | IPL strike rate (150) +32%; recent IPL matches (0.00) -22%; T20 matches played (221) -10% |
| 20 | Daniel Sams | allrounder (OS) | ₹1.50 cr | **₹2.30 cr** | high | recent IPL matches (0.00) -25%; recent strike rate (165) +33%; recent death-overs economy (9.66) +7% |
| 21 | Michael Bracewell | allrounder (OS) | ₹2.00 cr | **₹2.25 cr** | high | recent IPL matches (0.00) -21%; overseas player (yes) -7%; recent dot-ball % (30) -5% |
| 22 | Adam Milne | bowler (OS) | ₹2.00 cr | **₹2.25 cr** | high | recent IPL matches (1.00) -21%; years in T20 (16) -15%; recent wickets per match (1.35) +13% |
| 23 | Bevon Jacobs | batter (OS) | ₹2.00 cr | **₹2.20 cr** | high | recent IPL matches (0.00) -20%; overseas player (yes) -6%; auction purse size (130) +5% |
| 24 | Wanindu Hasaranga | allrounder (OS) | ₹2.00 cr | **₹2.20 cr** | high | recent IPL matches (11) +11%; years in T20 (9.10) -9%; T20 matches played (228) -8% |
| 25 | Allah Mohammad Ghazanfar | bowler (OS) | ₹1.50 cr | **₹2.20 cr** | high | recent IPL matches (11) +19%; recent death-overs economy (9.48) +9%; overseas player (yes) -7% |
| 26 | Nehal Wadhera | allrounder | ₹30 L | **₹2.20 cr** | high | recent IPL matches (21) +97%; recent T20 matches (27) +13%; recent IPL runs per match (21) +13% |
| 27 | Mujeeb Ur Rahman | bowler (OS) | ₹2.00 cr | **₹2.00 cr** | high | recent IPL matches (1.00) -21%; T20 matches played (211) -12%; years in T20 (9.04) -9% |
| 28 | Dan Lawrence | allrounder (OS) | ₹2.00 cr | **₹2.00 cr** | high | recent IPL matches (0.00) -22%; T20 matches played (159) -13%; recent death-overs economy (8.80) +7% |
| 29 | Tom Curran | allrounder (OS) | ₹2.00 cr | **₹2.00 cr** | high | recent IPL matches (0.00) -22%; IPL economy (11) -9%; T20 matches played (237) -9% |
| 30 | Wiaan Mulder | allrounder (OS) | ₹2.00 cr | **₹2.00 cr** | high | recent IPL matches (1.00) -22%; overseas player (yes) -5%; recent economy (9.83) +5% |
| 31 | Will O'Rourke | bowler (OS) | ₹2.00 cr | **₹2.00 cr** | high | recent IPL matches (3.00) -17%; IPL economy (13) -9%; time since last match (510) -8% |
| 32 | Shahrukh Khan | batter | ₹30 L | **₹1.95 cr** | high | recent IPL matches (16) +104%; recent T20 matches (22) +15%; career dot-ball % (18) +11% |
| 33 | Matthew Forde | allrounder (OS) | ₹1.25 cr | **₹1.85 cr** | high | recent IPL matches (0.00) -23%; recent strike rate (143) +8%; recent death-overs economy (10) +8% |
| 34 | Nitish Rana | batter | ₹50 L | **₹1.75 cr** | high | recent IPL matches (20) +92%; years in T20 (11) -13%; recent death-overs strike rate (225) +13% |
| 35 | Riley Meredith | bowler (OS) | ₹1.50 cr | **₹1.70 cr** | high | recent IPL matches (0.00) -25%; auction purse size (130) +10%; recent death-overs economy (9.03) +10% |
| 36 | Anmol Sharma | batter | ₹30 L | **₹1.70 cr** | high | recent IPL matches (29) +126%; IPL strike rate (171) +37%; recent IPL runs per match (35) +27% |
| 37 | Jayden Seales | bowler (OS) | ₹1.50 cr | **₹1.65 cr** | high | recent IPL matches (0.00) -22%; auction purse size (130) +5%; recent batting average (3.00) +5% |
| 38 | Sachin Yadav | batter | ₹30 L | **₹1.60 cr** | high | recent IPL matches (29) +131%; recent IPL runs per match (34) +32%; years in T20 (15) -20% |
| 39 | Richard Gleeson | bowler (OS) | ₹1.50 cr | **₹1.55 cr** | high | recent IPL matches (1.00) -25%; recent death-overs economy (9.13) +10%; auction purse size (130) +9% |
| 40 | Maheesh Theekshana | bowler (OS) | ₹1.00 cr | **₹1.55 cr** | high | recent IPL matches (11) +26%; auction purse size (130) +9%; recent death-overs economy (10) +9% |
| 41 | Rituraj Sharma | keeper | ₹30 L | **₹1.55 cr** | high | recent IPL matches (24) +109%; years in T20 (19) -23%; recent IPL runs per match (29) +20% |
| 42 | Keemo Paul | allrounder (OS) | ₹1.50 cr | **₹1.50 cr** | high | recent IPL matches (0.00) -25%; T20 matches played (150) -8%; years in T20 (9.36) -8% |
| 43 | David Wiese | allrounder (OS) | ₹1.50 cr | **₹1.50 cr** | high | recent IPL matches (0.00) -25%; T20 matches played (291) -6%; recent death-overs economy (13) +5% |
| 44 | Billy Stanlake | bowler (OS) | ₹1.25 cr | **₹1.50 cr** | high | recent IPL matches (0.00) -23%; recent death-overs economy (7.20) +19%; years in T20 (11) -7% |
| 45 | Jaydev Unadkat | bowler | ₹1.00 cr | **₹1.50 cr** | high | years in T20 (17) -23%; recent IPL matches (11) +24%; recent death-overs economy (6.89) +24% |
| 46 | Karun Nair | batter | ₹75 L | **₹1.40 cr** | high | recent IPL matches (10) +30%; T20 matches played (128) -12%; years in T20 (14) -11% |
| 47 | Madhav Singh Pathania | allrounder | ₹30 L | **₹1.35 cr** | high | recent IPL matches (13) +94%; previous auction price (₹18.00 cr) +21%; recent T20 matches (33) +12% |
| 48 | Duan Jansen | allrounder (OS) | ₹1.00 cr | **₹1.30 cr** | high | recent IPL matches (0.00) -23%; recent strike rate (140) +9%; overseas player (yes) -5% |
| 49 | Dushmantha Chameera | bowler (OS) | ₹1.00 cr | **₹1.30 cr** | high | auction purse size (130) +10%; recent IPL matches (7.00) -8%; years in T20 (11) -8% |
| 50 | Ottneil Baartman | bowler (OS) | ₹1.00 cr | **₹1.25 cr** | high | recent IPL matches (0.00) -23%; recent death-overs economy (9.05) +10%; career boundary % (3.23) -7% |
| 51 | Zak Foulkes | allrounder (OS) | ₹1.00 cr | **₹1.25 cr** | high | recent IPL matches (0.00) -21%; recent death-overs economy (9.36) +8%; overseas player (yes) -6% |
| 52 | Kartik Yadav | allrounder | ₹30 L | **₹1.15 cr** | high | recent IPL matches (26) +128%; recent T20 matches (43) +14%; auction purse size (130) +13% |
| 53 | Nikhil Chaudhary | allrounder (OS) | ₹1.00 cr | **₹1.05 cr** | high | recent IPL matches (0.00) -23%; recent death-overs economy (8.00) +10%; overseas player (yes) -7% |
| 54 | Nathan Smith | allrounder (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (0.00) -23%; overs bowled per match (2.99) +9%; overseas player (yes) -7% |
| 55 | Kusal Mendis | keeper (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (1.00) -24%; T20 matches played (179) -13%; years in T20 (10) -9% |
| 56 | Akash Deep | bowler | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (6.00) -17%; overseas player (no) +9%; IPL economy (12) -8% |
| 57 | Mohammad Nabi | allrounder (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (0.00) -23%; recent death-overs economy (5.73) +21%; years in T20 (14) -14% |
| 58 | Umesh Yadav | bowler | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (0.00) -23%; years in T20 (17) -22%; recent death-overs economy (7.50) +13% |
| 59 | Dunith Wellalage | allrounder (OS) | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (0.00) -23%; overseas player (yes) -7%; recent death-overs economy (8.40) +7% |
| 60 | Matthew Fisher | bowler (OS) | ₹1.00 cr | **₹1.00 cr** | medium | recent IPL matches (0.00) -21%; overseas player (yes) -6%; years in T20 (12) -6% |
| 61 | Blair Tickner | bowler (OS) | ₹1.00 cr | **₹1.00 cr** | medium | recent IPL matches (0.00) -23%; overseas player (yes) -5%; recent death-overs economy (no data) -5% |
| 62 | James Coles | allrounder (OS) | ₹75 L | **₹90 L** | high | recent IPL matches (0.00) -22%; overseas player (yes) -7%; recent strike rate (153) +6% |
| 63 | Manvanth Kumar | allrounder | ₹30 L | **₹90 L** | high | recent IPL matches (22) +102%; career boundary % (2.78) -13%; recent T20 matches (28) +12% |
| 64 | Eathan Bosch | allrounder (OS) | ₹75 L | **₹85 L** | high | recent IPL matches (0.00) -22%; recent death-overs economy (13) +8%; overseas player (yes) -5% |
| 65 | Reece Topley | bowler (OS) | ₹75 L | **₹85 L** | high | recent IPL matches (1.00) -25%; auction purse size (130) +9%; recent strike rate (82) +8% |
| 66 | Nqobani Mokoena | allrounder (OS) | ₹75 L | **₹80 L** | high | recent IPL matches (0.00) -22%; recent death-overs economy (9.12) +7%; overseas player (yes) -5% |
| 67 | Sineth Jayawardena | batter (OS) | ₹75 L | **₹75 L** | low | recent IPL matches (0.00) -22%; overseas player (yes) -6%; recent strike rate (109) -5% |
| 68 | Deepak Hooda | allrounder | ₹75 L | **₹75 L** | high | recent IPL matches (6.00) -19%; years in T20 (12) -12%; T20 matches played (166) -9% |
| 69 | Dian Forrester | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; overseas player (yes) -8%; career dot-ball % (35) -6% |
| 70 | Shamar Springer | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; years in T20 (9.34) -7%; overseas player (yes) -6% |
| 71 | Connor Esterhuizen | keeper (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; overseas player (yes) -7%; recent death-overs strike rate (230) +6% |
| 72 | Rahul Tripathi | keeper | ₹75 L | **₹75 L** | high | recent IPL matches (5.00) -20%; years in T20 (11) -12%; T20 matches played (134) -9% |
| 73 | Arab Gul | bowler (OS) | ₹75 L | **₹75 L** | low | recent IPL matches (0.00) -22%; years in T20 (0.99) +9%; overseas player (yes) -5% |
| 74 | Will Sutherland | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -21%; overseas player (yes) -6%; auction purse size (130) +5% |
| 75 | Kuldeep Sen | bowler | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -21%; time since last match (974) -7%; auction purse size (130) +7% |
| 76 | Shamar Joseph | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; recent death-overs economy (9.04) +8%; overseas player (yes) -6% |
| 77 | Shivam Mavi | bowler | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -22%; overseas player (no) +7%; years in T20 (8.67) -6% |
| 78 | Umran Malik | bowler | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; overseas player (no) +7%; recent death-overs economy (no data) -5% |
| 79 | Roston Chase | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; T20 matches played (150) -10%; recent death-overs economy (8.82) +7% |
| 80 | Blessing Muzarabani | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (2.00) -22%; recent death-overs economy (9.16) +9%; recent IPL wickets per match (2.00) +8% |
| 81 | Dilshan Madushanka | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -23%; career boundary % (4.76) -8%; recent death-overs economy (9.89) +8% |
| 82 | Chris Green | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -24%; recent death-overs economy (10) +8%; auction purse size (130) +6% |
| 83 | Jason Smith | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -21%; overseas player (yes) -6%; recent death-overs strike rate (104) +5% |
| 84 | Kwena Maphaka | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (2.00) -22%; IPL economy (13) -8%; recent strike rate (84) +8% |
| 85 | Lizaad Williams | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; overseas player (yes) -6%; auction purse size (130) +4% |
| 86 | Matthew Potts | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -23%; recent death-overs economy (9.87) +7%; overseas player (yes) -6% |
| 87 | Sumit Sharma | allrounder | ₹30 L | **₹70 L** | high | recent IPL matches (16) +106%; recent T20 matches (20) +12%; auction purse size (130) +9% |
| 88 | Amshi de Silva | allrounder (OS) | ₹40 L | **₹65 L** | high | recent IPL matches (0.00) -19%; career batting average (3.80) +8%; recent death-overs economy (9.34) +6% |
| 89 | Jakeem Pollard | bowler (OS) | ₹40 L | **₹60 L** | low | recent IPL matches (0.00) -19%; career batting average (0.00) +10%; career dot-ball % (47) +7% |
| 90 | Vivek Shelar | bowler | ₹30 L | **₹55 L** | low | recent death-overs economy (6.75) +50%; recent IPL matches (0.00) -19%; career batting average (0.00) +9% |
| 91 | Andries Gous | keeper (OS) | ₹50 L | **₹50 L** | high | recent IPL matches (0.00) -22%; overseas player (yes) -9%; auction purse size (130) +7% |
| 92 | Ishant Sharma | bowler | ₹50 L | **₹50 L** | high | years in T20 (19) -23%; T20 matches played (154) -9%; IPL matches (117) -7% |
| 93 | Paul Walter | batter (OS) | ₹50 L | **₹50 L** | high | recent IPL matches (0.00) -22%; T20 matches played (153) -11%; recent boundary % (25) -8% |
| 94 | Jordan Thompson | allrounder (OS) | ₹50 L | **₹50 L** | high | recent IPL matches (0.00) -22%; recent death-overs economy (10) +7%; overseas player (yes) -6% |
| 95 | Divansh Rawat | bowler | ₹50 L | **₹50 L** | low | recent IPL matches (0.00) -19%; time since last match (605) -7%; overseas player (no) +7% |
| 96 | Mahipal Lomror | batter | ₹40 L | **₹50 L** | high | recent IPL matches (0.00) -22%; years in T20 (8.94) -11%; IPL strike rate (141) +8% |
| 97 | Sahil Parakh | batter | ₹30 L | **₹50 L** | high | recent IPL matches (4.00) -12%; IPL strike rate (139) +12%; years in T20 (0.64) +11% |
| 98 | Tejasvi Dahiya | keeper | ₹30 L | **₹50 L** | low | recent IPL matches (2.00) -14%; previous auction price (₹3.00 cr) +13%; years in T20 (0.57) +10% |
| 99 | Kunal Singh Rathore | keeper | ₹30 L | **₹50 L** | low | recent strike rate (166) +35%; recent IPL matches (1.00) -20%; recent death-overs strike rate (190) +7% |
| 100 | Aryaman Singh | allrounder | ₹30 L | **₹50 L** | low | recent death-overs economy (4.63) +50%; recent IPL matches (0.00) -19%; career batting average (3.00) +8% |
| 101 | Prashant Veer | allrounder | ₹30 L | **₹45 L** | high | previous auction price (₹14.20 cr) +22%; recent IPL matches (6.00) -12%; IPL strike rate (134) +7% |
| 102 | Himmat Singh | batter | ₹30 L | **₹40 L** | high | recent IPL matches (5.00) -14%; years in T20 (8.93) -12%; recent IPL runs per match (18) +9% |
| 103 | Satyanarayana Raju | bowler | ₹30 L | **₹40 L** | low | recent IPL matches (2.00) -14%; recent death-overs economy (8.96) +9%; overseas player (no) +5% |
| 104 | Gurdeep Singh Sodhi | bowler | ₹30 L | **₹40 L** | high | recent IPL matches (0.00) -20%; recent T20 matches (21) +11%; auction purse size (130) +9% |
| 105 | Kumar Kartikeya | bowler | ₹30 L | **₹40 L** | high | recent death-overs economy (4.40) +40%; recent IPL matches (4.00) -15%; career boundary % (2.70) -10% |
| 106 | Atharva Taide | batter | ₹30 L | **₹40 L** | high | recent IPL matches (1.00) -19%; IPL strike rate (147) +11%; years in T20 (7.81) -9% |
| 107 | Chetan Sakariya | bowler | ₹30 L | **₹40 L** | high | recent death-overs economy (6.25) +45%; recent IPL matches (1.00) -19%; career batting average (3.71) +8% |
| 108 | Sayan Ghosh | bowler | ₹30 L | **₹40 L** | medium | recent death-overs economy (4.57) +51%; recent IPL matches (0.00) -19%; recent wickets per match (1.83) +10% |
| 109 | Danish Malewar | batter | ₹30 L | **₹40 L** | low | recent IPL matches (2.00) -14%; years in T20 (0.66) +12%; recent strike rate (148) +7% |
| 110 | Krish Bhagat | allrounder | ₹30 L | **₹35 L** | low | recent IPL matches (3.00) -14%; years in T20 (0.66) +8%; recent death-overs economy (8.91) +7% |
| 111 | Ravi Singh | keeper | ₹30 L | **₹35 L** | low | recent IPL matches (1.00) -20%; years in T20 (0.58) +10%; recent IPL wickets per match (0.00) +9% |
| 112 | Bailapudi Yeswanth | bowler | ₹30 L | **₹35 L** | low | recent IPL matches (0.00) -19%; recent wickets per match (1.33) +9%; career economy (5.46) +7% |
| 113 | Abhinav Manohar | batter | ₹30 L | **₹35 L** | high | recent IPL matches (5.00) -14%; previous auction price (₹3.20 cr) +12%; recent strike rate (94) -6% |
| 114 | Ashwin Hebbar | batter | ₹30 L | **₹35 L** | medium | recent strike rate (172) +34%; recent IPL matches (0.00) -20%; overseas player (no) +6% |
| 115 | Mangesh Yadav | allrounder | ₹30 L | **₹35 L** | low | recent IPL matches (no data) -18%; previous auction price (₹5.20 cr) +19%; previous price vs purse (0.04) +8% |
| 116 | Robin Minz | keeper | ₹30 L | **₹35 L** | low | recent IPL matches (4.00) -13%; auction purse size (130) +7%; years in T20 (1.73) +5% |
| 117 | Simarjeet Singh | bowler | ₹30 L | **₹35 L** | high | recent IPL matches (4.00) -12%; career batting average (3.00) +10%; years in T20 (7.10) -8% |
| 118 | Aman Khan | allrounder | ₹30 L | **₹35 L** | high | recent IPL matches (0.00) -21%; recent death-overs economy (8.43) +11%; recent death-overs strike rate (202) +8% |
| 119 | Pukhraj Mann | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; recent strike rate (155) +7%; overseas player (no) +6% |
| 120 | Uday Saharan | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +6%; auction purse size (130) +4% |
| 121 | Yash Dhull | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -21%; recent strike rate (188) -8%; recent death-overs strike rate (296) +7% |
| 122 | Khilan Patel | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +6%; recent strike rate (253) -6% |
| 123 | M Hemanth Reddy | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +6%; auction purse size (130) +4% |
| 124 | Sukhdeep Singh Bajwa | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent death-overs economy (10) +5%; overseas player (no) +4% |
| 125 | Vikalp Tiwari | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent strike rate (204) -6%; overseas player (no) +6% |
| 126 | Bipin Saurabh | keeper | ₹30 L | **₹30 L** | medium | recent strike rate (173) +35%; recent IPL matches (0.00) -20%; overseas player (no) +6% |
| 127 | Mohammed Azharuddeen | keeper | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; years in T20 (11) -7%; recent strike rate (182) -6% |
| 128 | SDNV Prasad | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent strike rate (142) +6%; overseas player (no) +5% |
| 129 | Siddharth Joon | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; wicketkeeper (yes) +5%; overseas player (no) +5% |
| 130 | Yash Dalal | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; wicketkeeper (yes) +5%; overseas player (no) +5% |
| 131 | Abhilash Shetty | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; career batting average (0.67) +8%; recent death-overs economy (9.29) +6% |
| 132 | Mohammed Izhar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; career batting average (1.00) +7%; overseas player (no) +5% |
| 133 | Money Grewal | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 134 | Naman Tiwari | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 135 | Onkar Tarmale | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +5% |
| 136 | Pratyush Kumar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; career batting average (1.00) +7%; auction purse size (130) +5% |
| 137 | Raj Limbani | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent death-overs economy (8.40) +10%; career batting average (0.00) +10% |
| 138 | Badal Rawat | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent wickets per match (1.33) +8%; career batting average (2.00) +7% |
| 139 | Kartik Chadha | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; career batting average (0.00) +9%; recent wickets per match (1.33) +7% |
| 140 | Mayank Markande | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (3.00) -14%; years in T20 (8.92) -11%; recent T20 matches (3.00) -5% |
| 141 | Satvik Deswal | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +5% |
| 142 | Shivam Shukla | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; career batting average (4.00) +7%; overseas player (no) +4% |
| 143 | Aaryavir Sehwag | batter | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 144 | Balasubramaniam Sachin | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +7%; recent strike rate (144) +5% |
| 145 | Kodimela Himateja | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent strike rate (153) +7%; overseas player (no) +7% |
| 146 | Shikhar Mohan | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (0.00) +15%; auction purse size (130) +8% |
| 147 | Vihaan Malhotra | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +7%; recent strike rate (157) +7% |
| 148 | Emanjot Singh Chahal | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; career batting average (0.00) +13%; auction purse size (130) +6% |
| 149 | Karan Lal | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent strike rate (189) -8%; overseas player (no) +6% |
| 150 | Md Kounain Quraishi | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent strike rate (162) +9%; overseas player (no) +6% |
| 151 | Nachiket Bhute | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent wickets per match (1.75) +5%; overseas player (no) +5% |
| 152 | Samant Jakhar | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; career dot-ball % (22) +9%; recent strike rate (148) +8% |
| 153 | Sanvir Singh | allrounder | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -21%; career dot-ball % (24) +11%; overseas player (no) +7% |
| 154 | Yudhvir Singh | allrounder | ₹30 L | **₹30 L** | high | recent IPL matches (4.00) -13%; IPL economy (11) -9%; years in T20 (7.09) -7% |
| 155 | Aryan Juyal | keeper | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -21%; recent strike rate (163) +8%; recent death-overs strike rate (207) +8% |
| 156 | Harvansh Pangalia | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent strike rate (152) +7%; overseas player (no) +7% |
| 157 | Harvik Desai | keeper | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; overseas player (no) +6%; auction purse size (130) +5% |
| 158 | Kunal Chandela | keeper | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; recent death-overs strike rate (206) +8%; overseas player (no) +6% |
| 159 | Ruchit Ahir | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +5%; auction purse size (130) +4% |
| 160 | Harsh Raj | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent death-overs economy (10) +9%; career batting average (4.00) +8% |
| 161 | M Nidheesh | bowler | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; recent death-overs economy (10) +9%; recent wickets per match (2.33) +6% |
| 162 | Rishabh Rajput | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 163 | Safvan Patel | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; years in T20 (1.13) +11%; auction purse size (130) +5% |
| 164 | Amit Kumar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +5% |
| 165 | Jhathavedh Subramanyan | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +5% |
| 166 | Karthik B Nair | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent death-overs economy (no data) -5%; overseas player (no) +5% |
| 167 | Mohit Rathee | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (1.00) +7%; time since last match (1347) -5% |
| 168 | Rahul Bhutra | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 169 | Rohan Bhutra | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 170 | Vignesh Puthur | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (5.00) -12%; career batting average (0.00) +8%; recent death-overs economy (no data) -6% |
| 171 | Vishal Nishad | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +5% |
| 172 | Ajay Mandal | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -21%; recent strike rate (164) +9%; years in T20 (8.94) -8% |
| 173 | Aman Mokhade | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (1.00) +12%; time since last match (1516) -5% |
| 174 | Ankit Kumar | batter | ₹30 L | **₹30 L** | medium | recent strike rate (175) +36%; recent IPL matches (0.00) -20%; overseas player (no) +6% |
| 175 | Anmolpreet Singh | batter | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -20%; years in T20 (8.93) -8%; auction purse size (130) +6% |
| 176 | Jay Jain | batter | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 177 | Manan Vohra | batter | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -20%; IPL strike rate (131) +6%; auction purse size (130) +6% |
| 178 | Rahul Kumar | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (3.00) +10%; auction purse size (130) +5% |
| 179 | Arjun Rajput | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; career batting average (0.00) +14%; auction purse size (130) +6% |
| 180 | Ayush Vartak | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 181 | Deepesh Devendran | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 182 | Mohit Ulva | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent wickets per match (2.00) +6%; recent death-overs economy (no data) -5% |
| 183 | R S Ambrish | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; auction purse size (130) +7%; recent death-overs economy (no data) -4% |
| 184 | Tripuresh Singh | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; career batting average (4.80) +6%; recent wickets per match (1.33) +5% |
| 185 | Varun Bisht | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent death-overs strike rate (208) +7%; overseas player (no) +7% |
| 186 | Abhishek Pathak | keeper | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -18%; years in T20 (16) -15%; time since last match (3994) -6% |
| 187 | Aditya Raval | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; wicketkeeper (yes) +5%; overseas player (no) +5% |
| 188 | Ashish Siwach | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; wicketkeeper (yes) +5%; overseas player (no) +5% |
| 189 | Athish SR | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; wicketkeeper (yes) +5%; overseas player (no) +5% |
| 190 | Dinesh Bana | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent strike rate (190) -7%; overseas player (no) +6% |
| 191 | Hardik Tamore | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent strike rate (143) +5%; auction purse size (130) +5% |
| 192 | Tushar Raheja | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +7%; recent strike rate (147) +6% |
| 193 | KM Asif | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -20%; years in T20 (8.93) -8%; career batting average (1.00) +7% |
| 194 | Kuldip Yadav | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; career batting average (1.00) +6%; overseas player (no) +5% |
| 195 | Navpreet Singh | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (1.00) +10%; auction purse size (130) +9% |
| 196 | Pranav Ragavendra | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 197 | Sahil Bhaskar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; career batting average (0.00) +10%; auction purse size (130) +7% |
| 198 | Tom Balkin | bowler (OS) | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; years in T20 (0.97) +7%; auction purse size (130) +4% |
| 199 | Aniket Rahal | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 200 | Jassinder Singh | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -18%; recent T20 matches (18) +10%; T20I matches (66) +10% |
| 201 | Jikku Bright | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 202 | Jishan Adil | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 203 | Khairullah Nikmal | bowler (OS) | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; overs bowled per match (3.00) +11%; career batting average (2.00) +10% |
| 204 | Mayur Patel | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -21%; recent T20 matches (36) +9%; auction purse size (130) +8% |
| 205 | Ramesh Kumar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +5% |
| 206 | Tejpreet Singh | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 207 | Aarya Desai | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +6%; auction purse size (130) +4% |
| 208 | Adarsh Singh | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +7%; auction purse size (130) +4% |
| 209 | Parth Choudhary | batter | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 210 | Rohan Kunnummal | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent strike rate (164) +8%; auction purse size (130) +6% |
| 211 | Salman Nizar | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -21%; years in T20 (8.94) -7%; overseas player (no) +6% |
| 212 | Yajas Sharma | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; auction purse size (130) +6%; time since last match (2159) -5% |
| 213 | Aman Bhadoriya | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (0.00) +15%; auction purse size (130) +8% |
| 214 | Arjun Azad | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent strike rate (159) +7%; overseas player (no) +6% |
| 215 | Maxwell Swaminathan | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overs bowled per match (3.00) +9%; auction purse size (130) +6% |
| 216 | Pugazhendi Akash | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +6%; recent strike rate (221) -5% |
| 217 | Ritik Tada | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; career batting average (1.00) +8%; overseas player (no) +4% |
| 218 | Sunny Sandhu | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; career batting average (3.67) +9%; recent batting average (3.67) +6% |
| 219 | Yash Kadam | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent wickets per match (1.75) +9%; career wickets per match (1.75) +6% |
| 220 | Anshuman Hooda | bowler | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -18%; career batting average (0.67) +9%; auction purse size (130) +9% |
| 221 | Arbind Rai | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 222 | Atif Mushtaq | bowler | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; auction purse size (130) +5%; recent death-overs economy (no data) -5% |
| 223 | Ishant Bhardwaj | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 224 | JJ Basson | bowler (OS) | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; years in T20 (0.67) +7%; auction purse size (130) +5% |
| 225 | Rakshan Readdi | bowler | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent death-overs economy (7.60) +22%; recent wickets per match (1.80) +6% |
| 226 | Vidwath Kaverappa | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; career batting average (0.00) +11%; auction purse size (130) +6% |
| 227 | Vijay Kumar | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -19%; years in T20 (19) -18%; IPL matches (104) -6% |
| 228 | Anirudh Singh | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; years in T20 (17) -15%; auction purse size (130) +7% |
| 229 | Matthew de Villiers | batter (OS) | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -18%; auction purse size (130) +6%; years in T20 (0.97) +6% |
| 230 | Musaif Ajaz | batter | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 231 | Rahul Raj Namala | batter | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 232 | Atharva Ankolekar | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; overseas player (no) +5%; recent death-overs economy (no data) -4% |
| 233 | Daksh Kamra | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 234 | Dev Lakra | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (1.00) +12%; time since last match (1138) -5% |
| 235 | Eden Apple Tom | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 236 | Sairaj Patil | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent death-overs economy (8.33) +11%; recent strike rate (194) -8% |
| 237 | Swapnil Singh | allrounder | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -19%; years in T20 (11) -7%; auction purse size (130) +5% |
| 238 | Ganesh Suthar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 239 | Jitender Rana | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; career batting average (1.00) +7%; auction purse size (130) +6% |
| 240 | Lalit Yadav | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -21%; years in T20 (8.93) -9%; auction purse size (130) +6% |
| 241 | Manit Jasrotia | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 242 | Parush Mandal | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 243 | Dheeraj Kumar | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; auction purse size (130) +6%; career batting average (6.00) +5% |
| 244 | S Sooraj Varma | batter | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 245 | Shubham Khajuria | batter | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent strike rate (155) +6%; years in T20 (11) -6% |
| 246 | Sumeir Zaveri | batter | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 247 | Yash Bhatia | batter | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +7%; recent strike rate (145) +5% |
| 248 | Atit Sheth | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; recent strike rate (164) +9%; recent boundary % (28) -8% |
| 249 | Chiragvir Dhindsa | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; career batting average (3.50) +9%; career economy (5.50) +6% |
| 250 | Hrithik Shokeen | allrounder | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -19%; auction purse size (130) +6%; time since last match (1150) -5% |
| 251 | Mayank Rawat | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +4%; auction purse size (130) +4% |
| 252 | Praveen Dubey | allrounder | ₹30 L | **₹30 L** | high | recent IPL matches (1.00) -20%; years in T20 (8.94) -10%; recent strike rate (144) +7% |
| 253 | Tanush Kotian | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -18%; time since last match (731) -7%; IPL runs per match (24) +6% |
| 254 | Yuvraj Chaudhary | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; auction purse size (130) +5%; recent strike rate (146) +5% |
| 255 | Ajay Yadav | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (0.00) +11%; auction purse size (130) +9% |
| 256 | Gideon Peters | bowler (OS) | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -18%; career batting average (2.00) +10%; auction purse size (130) +8% |
| 257 | Harsh Tanna | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (2.00) +9%; time since last match (1602) -5% |
| 258 | Irfan Umair | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 259 | Sayed Irfan Aftab | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 260 | Sunil Kumar | bowler | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -18%; auction purse size (130) +6%; recent death-overs economy (no data) -4% |
| 261 | Divyansh Joshi | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent boundary % (23) +6%; overseas player (no) +6% |
| 262 | Kartik Siddhu | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 263 | R Rajkumar | allrounder | ₹30 L | **₹30 L** | low | recent strike rate (174) +36%; recent IPL matches (0.00) -20%; career dot-ball % (22) +9% |
| 264 | Rajandeep Singh | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; auction purse size (130) +5%; overseas player (no) +4% |
| 265 | Sammar Gajjar | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; overseas player (no) +5%; recent death-overs economy (no data) -4% |
| 266 | Shubhang Hegde | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (0.00) +14%; auction purse size (130) +7% |
| 267 | Vanshaj Sharma | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -20%; recent strike rate (208) -6%; overseas player (no) +6% |
| 268 | Yash Dabas | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 269 | Aryan Pandey | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -20%; years in T20 (11) -6%; recent death-overs economy (no data) -4% |
| 270 | Ashwanth Valthapa | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (5.00) +6%; time since last match (1007) -5% |
| 271 | Harsh Tyagi | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; time since last match (733) -6%; auction purse size (130) +6% |
| 272 | Luckyraj Vaghela | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 273 | Mopada Ravikiran | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 274 | Rohit Kumar | allrounder | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -20%; auction purse size (130) +6%; overseas player (no) +5% |
| 275 | Yash Rathod | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; auction purse size (130) +6%; time since last match (2159) -5% |
| 276 | Ankit Dabas | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; auction purse size (130) +6%; years in T20 (11) -5% |
| 277 | Irfan ul-Haq | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (0.00) +15%; auction purse size (130) +8% |
| 278 | Jitender Pal | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 279 | Jonty Sidhu | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; time since last match (2157) -7%; auction purse size (130) +6% |
| 280 | Pavan Shankar | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 281 | Rohan Rana | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 282 | Siddhant Bansal | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -18%; overseas player (no) +5%; auction purse size (130) +4% |
