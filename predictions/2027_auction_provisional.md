# PROVISIONAL: IPL 2027 auction predictions for released players

Not the official pool. These are the players franchises released in November. Base prices are **estimated** from each player's last IPL price, because players pick their own base price when they register. Replaced by the real predictions once BCCI publishes the auction list.

Published 01 December 2026, before the auction on 16 December 2026. Model: LightGBM trained on IPL auctions 2008 to 2026 (see the README for how it was tested). Reasons are the biggest SHAP drivers. Confidence is low for players with little T20 data.

After the auction this file gets the actual prices and an honest look at the misses.

Money check: teams have ₹304.9 cr for 67 slots, so expect about ₹268 cr to be spent. The model's top 67 add up to ₹132 cr, so star prices are probably too low.

| # | Player | Role | Base | Predicted | Confidence | Why |
|---|---|---|---|---|---|---|
| 1 | Avesh Khan | bowler | ₹2.00 cr | **₹7.75 cr** | high | IPL strike rate (158) +45%; recent IPL matches (20) +44%; previous auction price (₹9.75 cr) +18% |
| 2 | Travis Head | batter (OS) | ₹2.00 cr | **₹6.45 cr** | high | recent IPL matches (27) +76%; IPL strike rate (170) +48%; recent IPL runs per match (29) +13% |
| 3 | Trent Boult | bowler (OS) | ₹2.00 cr | **₹5.80 cr** | high | recent IPL matches (21) +39%; previous auction price (₹12.50 cr) +25%; years in T20 (14) -8% |
| 4 | Mitchell Starc | bowler (OS) | ₹2.00 cr | **₹5.30 cr** | high | recent IPL matches (18) +42%; previous auction price (₹11.75 cr) +25%; years in T20 (15) -8% |
| 5 | Deepak Chahar | bowler | ₹2.00 cr | **₹5.15 cr** | high | recent IPL matches (22) +41%; previous auction price (₹9.25 cr) +19%; recent strike rate (142) +7% |
| 6 | Matheesha Pathirana | bowler (OS) | ₹2.00 cr | **₹4.70 cr** | high | recent IPL matches (13) +38%; previous auction price (₹18.00 cr) +22%; recent batting average (3.50) +4% |
| 7 | Nehal Wadhera | batter | ₹2.00 cr | **₹4.50 cr** | high | recent IPL matches (21) +37%; recent strike rate (141) +9%; IPL strike rate (140) +9% |
| 8 | Shimron Hetmyer | batter (OS) | ₹2.00 cr | **₹4.45 cr** | high | recent IPL matches (20) +40%; IPL strike rate (149) +22%; previous auction price (₹8.50 cr) +18% |
| 9 | Pathum Nissanka | batter (OS) | ₹2.00 cr | **₹4.10 cr** | high | IPL strike rate (159) +59%; recent IPL runs per match (28) +13%; T20 matches played (137) -8% |
| 10 | Tushar Deshpande | bowler | ₹2.00 cr | **₹3.75 cr** | high | recent IPL matches (17) +39%; IPL strike rate (150) +18%; years in T20 (8.94) -5% |
| 11 | Shahrukh Khan | allrounder | ₹2.00 cr | **₹3.70 cr** | high | recent IPL matches (16) +37%; IPL strike rate (148) +9%; years in T20 (11) -6% |
| 12 | Mustafizur Rahman | bowler (OS) | ₹2.00 cr | **₹3.60 cr** | high | previous auction price (₹9.20 cr) +20%; recent IPL matches (3.00) -16%; recent death-overs economy (7.35) +12% |
| 13 | Jacob Bethell | allrounder (OS) | ₹2.00 cr | **₹3.45 cr** | high | recent death-overs economy (3.18) +18%; recent strike rate (141) +8%; recent powerplay strike rate (135) +7% |
| 14 | Nitish Rana | allrounder | ₹2.00 cr | **₹3.05 cr** | high | recent IPL matches (20) +39%; T20 matches played (178) -8%; overseas player (no) +7% |
| 15 | Tejasvi Singh | keeper | ₹2.00 cr | **₹2.90 cr** | low | recent IPL matches (2.00) -15%; recent strike rate (205) +9%; overseas player (no) +9% |
| 16 | Prashant Veer | allrounder | ₹2.00 cr | **₹2.85 cr** | high | previous auction price (₹14.20 cr) +19%; recent IPL matches (6.00) -11%; IPL strike rate (134) +7% |
| 17 | Rachin Ravindra | allrounder (OS) | ₹2.00 cr | **₹2.75 cr** | high | recent death-overs economy (6.20) +16%; recent strike rate (148) +8%; recent powerplay strike rate (147) +7% |
| 18 | Spencer Johnson | bowler (OS) | ₹2.00 cr | **₹2.75 cr** | high | recent IPL matches (7.00) -6%; recent death-overs economy (9.57) +6%; recent strike rate (117) -4% |
| 19 | Lockie Ferguson | bowler (OS) | ₹2.00 cr | **₹2.70 cr** | high | IPL strike rate (153) +29%; recent IPL matches (7.00) -7%; years in T20 (9.95) -5% |
| 20 | AM Ghazanfar | bowler (OS) | ₹2.00 cr | **₹2.70 cr** | high | recent IPL matches (11) +13%; recent death-overs economy (9.48) +7%; previous auction price (₹4.80 cr) +6% |
| 21 | Gerald Coetzee | bowler (OS) | ₹2.00 cr | **₹2.55 cr** | high | recent IPL matches (4.00) -15%; overseas player (yes) -4%; recent T20 matches (21) +4% |
| 22 | Anrich Nortje | bowler (OS) | ₹2.00 cr | **₹2.50 cr** | high | recent IPL matches (3.00) -16%; IPL wickets per match (1.24) +7%; recent death-overs economy (8.29) +6% |
| 23 | Navdeep Saini | bowler | ₹2.00 cr | **₹2.35 cr** | high | recent IPL matches (1.00) -17%; years in T20 (11) -5%; overseas player (no) +5% |
| 24 | Wanindu Hasaranga | allrounder (OS) | ₹2.00 cr | **₹2.35 cr** | high | recent IPL matches (11) +11%; IPL wickets per match (1.24) +7%; T20 matches played (228) -4% |
| 25 | Mangesh Yadav | allrounder | ₹2.00 cr | **₹2.15 cr** | low | recent IPL matches (no data) -13%; T20 matches played (no data) -6%; overseas player (no) +6% |
| 26 | Matt Henry | bowler (OS) | ₹2.00 cr | **₹2.10 cr** | high | recent IPL matches (3.00) -17%; recent wickets per match (1.30) +5%; career wickets per match (1.24) +5% |
| 27 | Adam Milne | bowler (OS) | ₹2.00 cr | **₹2.00 cr** | high | recent IPL matches (1.00) -19%; years in T20 (16) -9%; recent wickets per match (1.35) +7% |
| 28 | Ben Duckett | keeper (OS) | ₹2.00 cr | **₹2.00 cr** | high | recent IPL matches (0.00) -18%; T20 matches played (159) -12%; recent strike rate (160) +8% |
| 29 | Mahipal Lomror | allrounder | ₹1.50 cr | **₹1.80 cr** | high | recent IPL matches (0.00) -20%; recent strike rate (142) +9%; overseas player (no) +6% |
| 30 | Kwena Maphaka | bowler (OS) | ₹1.50 cr | **₹1.50 cr** | high | recent IPL matches (2.00) -19%; overseas player (yes) -4%; recent death-overs economy (10) +4% |
| 31 | Matthew Short | allrounder (OS) | ₹1.50 cr | **₹1.50 cr** | high | recent IPL matches (3.00) -19%; T20 matches played (155) -9%; recent death-overs economy (11) -6% |
| 32 | Jaydev Unadkat | bowler | ₹1.00 cr | **₹1.40 cr** | high | recent IPL matches (11) +24%; recent death-overs economy (6.89) +17%; years in T20 (17) -10% |
| 33 | Abishek Porel | keeper | ₹30 L | **₹1.25 cr** | high | recent IPL matches (17) +83%; IPL strike rate (145) +19%; recent T20 matches (23) +11% |
| 34 | Akash Madhwal | bowler | ₹1.00 cr | **₹1.05 cr** | high | recent IPL matches (4.00) -19%; overseas player (no) +6%; recent batting average (4.00) +4% |
| 35 | Karun Nair | batter | ₹50 L | **₹1.05 cr** | high | recent IPL matches (10) +35%; IPL strike rate (131) +11%; T20 matches played (128) -9% |
| 36 | Akash Deep | bowler | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (6.00) -15%; overseas player (no) +6%; years in T20 (7.77) -4% |
| 37 | Naman Tiwari | bowler | ₹1.00 cr | **₹1.00 cr** | medium | recent IPL matches (0.00) -18%; overseas player (no) +6%; recent strike rate (no data) -4% |
| 38 | Ravi Singh | keeper | ₹75 L | **₹90 L** | low | recent IPL matches (1.00) -20%; overseas player (no) +9%; recent strike rate (196) +8% |
| 39 | Dushmantha Chameera | bowler (OS) | ₹75 L | **₹90 L** | high | T20 matches played (152) -5%; recent T20 matches (52) +6%; career wickets per match (1.18) +5% |
| 40 | Blessing Muzarabani | bowler (OS) | ₹75 L | **₹80 L** | high | recent IPL matches (2.00) -17%; recent IPL wickets per match (2.00) +5%; recent death-overs economy (9.16) +5% |
| 41 | Dian Forrester | allrounder (OS) | ₹75 L | **₹80 L** | high | recent IPL matches (0.00) -20%; recent strike rate (147) +8%; years in T20 (0.97) +7% |
| 42 | Richard Gleeson | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -21%; T20 matches played (137) -6%; career wickets per match (1.23) +5% |
| 43 | Ishant Sharma | bowler | ₹75 L | **₹75 L** | high | years in T20 (19) -12%; T20 matches played (154) -6%; recent death-overs economy (10) +4% |
| 44 | Luke Wood | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -21%; T20 matches played (183) -5%; career wickets per match (1.11) +5% |
| 45 | Connor Esterhuizen | keeper (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -20%; recent T20 matches (26) +5%; overseas player (yes) -4% |
| 46 | Rahul Tripathi | batter | ₹75 L | **₹75 L** | high | recent IPL matches (5.00) -18%; T20 matches played (134) -7%; years in T20 (11) -6% |
| 47 | Umran Malik | bowler | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -20%; career wickets per match (1.29) +4%; recent T20 matches (1.00) -4% |
| 48 | Kamindu Mendis | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (5.00) -18%; recent T20 matches (46) +8%; T20 matches played (101) -6% |
| 49 | Dishan Madushanka | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -20%; previous auction price (₹4.60 cr) +6%; recent death-overs economy (9.89) +5% |
| 50 | Shivam Mavi | bowler | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -21%; overseas player (no) +4%; recent T20 matches (2.00) -4% |
| 51 | David Payne | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (2.00) -17%; T20 matches played (172) -6%; career wickets per match (1.42) +5% |
| 52 | Kuldeep Sen | bowler | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -18%; career batting average (0.50) +5%; overseas player (no) +4% |
| 53 | Mitchell Owen | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -19%; recent powerplay strike rate (192) +5%; recent strike rate (190) +5% |
| 54 | Matthew Breetzke | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -20%; overseas player (yes) -5%; recent powerplay strike rate (135) +4% |
| 55 | George Linde | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (3.00) -17%; T20 matches played (135) -7%; recent strike rate (143) +6% |
| 56 | Rehan Ahmed | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -20%; recent death-overs economy (9.71) +6%; recent powerplay strike rate (122) +5% |
| 57 | Keshav Maharaj | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -19%; recent death-overs economy (6.22) +18%; T20 matches played (110) -3% |
| 58 | Zak Foulkes | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -18%; overseas player (yes) -4%; career dot-ball % (43) +4% |
| 59 | Kuldip Yadav | bowler | ₹30 L | **₹75 L** | high | recent IPL matches (26) +111%; recent T20 matches (43) +9%; pool size (86) -6% |
| 60 | Robin Minz | batter | ₹50 L | **₹55 L** | low | recent IPL matches (4.00) -17%; overseas player (no) +4%; career batting average (4.20) +4% |
| 61 | Swapnil Singh | allrounder | ₹50 L | **₹50 L** | high | recent IPL matches (0.00) -18%; recent T20 matches (0.00) -4%; years in T20 (11) -4% |
| 62 | Sahil Parakh | batter | ₹30 L | **₹50 L** | high | IPL strike rate (139) +16%; recent IPL matches (4.00) -12%; years in T20 (0.64) +10% |
| 63 | Danish Malewar | batter | ₹30 L | **₹40 L** | low | recent IPL matches (2.00) -13%; years in T20 (0.66) +10%; recent IPL runs per match (1.00) +6% |
| 64 | Arshin Kulkarni | allrounder | ₹30 L | **₹35 L** | medium | recent IPL matches (2.00) -13%; overseas player (no) +5%; years in T20 (2.63) +4% |
| 65 | Krish Bhagat | allrounder | ₹30 L | **₹35 L** | low | recent IPL matches (3.00) -12%; recent death-overs economy (8.91) +8%; years in T20 (0.66) +8% |
| 66 | Satvik Deswal | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -15%; overseas player (no) +3%; recent death-overs economy (no data) -3% |
| 67 | Vihaan Malhotra | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; overseas player (no) +6%; recent death-overs economy (no data) -4% |
| 68 | Kulwant Khejroliya | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (2.00) -13%; years in T20 (8.93) -6%; recent T20 matches (2.00) -5% |
| 69 | Daksh Kamra | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -15%; overseas player (no) +3%; recent death-overs economy (no data) -3% |
| 70 | Luvinith Sisodia | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; recent powerplay strike rate (161) +5%; recent death-overs economy (no data) -4% |
| 71 | Onkar Tarmale | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -15%; overseas player (no) +3%; recent death-overs economy (no data) -3% |
| 72 | Amit Kumar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -15%; overseas player (no) +3%; recent death-overs economy (no data) -3% |
| 73 | Yudhvir Singh | allrounder | ₹30 L | **₹30 L** | high | recent IPL matches (4.00) -14%; career boundary % (29) +6%; overseas player (no) +4% |
| 74 | Vignesh Puthur | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (5.00) -13%; recent T20 matches (6.00) -4%; career batting average (0.00) +4% |
| 75 | Emanjot Chahal | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -16%; overseas player (no) +4%; recent death-overs economy (no data) -3% |
| 76 | Pyla Avinash | batter | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -15%; overseas player (no) +3%; recent death-overs economy (no data) -3% |
| 77 | Praveen Dubey | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (1.00) -20%; recent T20 matches (7.00) -4%; recent strike rate (144) +4% |
| 78 | Vishal Nishad | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -15%; overseas player (no) +3%; recent death-overs economy (no data) -3% |
| 79 | Ajay Mandal | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent strike rate (164) +5%; recent T20 matches (5.00) -3% |
| 80 | Atharva Ankolekar | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; overseas player (no) +4%; recent death-overs economy (no data) -3% |
| 81 | Mohammed Izhar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; career batting average (1.00) +5%; recent T20 matches (2.00) -3% |
| 82 | Mayank Markande | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (3.00) -13%; years in T20 (8.92) -6%; recent T20 matches (3.00) -5% |
| 83 | Mayank Rawat | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; overseas player (no) +4%; auction purse size (130) +4% |
| 84 | Ruchit Ahir | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -19%; overseas player (no) +4%; auction purse size (130) +4% |
| 85 | Aman Khan | allrounder | ₹30 L | **₹30 L** | high | recent IPL matches (0.00) -19%; recent death-overs economy (8.43) +6%; overseas player (no) +4% |
| 86 | Macneil Noronha | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -16%; overseas player (no) +4%; recent death-overs economy (no data) -3% |
