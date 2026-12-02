# PROVISIONAL: IPL 2027 auction predictions for released players

Not the official pool. These are the players franchises released in November. Base prices are **estimated** from each player's last IPL price, because players pick their own base price when they register. Replaced by the real predictions once BCCI publishes the auction list.

Published 02 December 2026, before the auction on 16 December 2026. Model: LightGBM trained on IPL auctions 2008 to 2026 (see the README for how it was tested). Reasons are the biggest SHAP drivers. Confidence is low for players with little T20 data.

After the auction this file gets the actual prices and an honest look at the misses.

Money check: teams have ₹304.9 cr for 67 slots, so expect about ₹268 cr to be spent. The model's top 67 add up to ₹149 cr, so star prices are probably too low.

| # | Player | Role | Base | Predicted | Confidence | Why |
|---|---|---|---|---|---|---|
| 1 | Avesh Khan | bowler | ₹2.00 cr | **₹8.25 cr** | high | IPL strike rate (158) +59%; recent IPL matches (20) +43%; previous auction price (₹9.75 cr) +22% |
| 2 | Trent Boult | bowler (OS) | ₹2.00 cr | **₹7.65 cr** | high | recent IPL matches (21) +39%; previous auction price (₹12.50 cr) +28%; recent death-overs economy (9.34) +12% |
| 3 | Mitchell Starc | bowler (OS) | ₹2.00 cr | **₹7.35 cr** | high | recent IPL matches (18) +45%; previous auction price (₹11.75 cr) +30%; years in T20 (15) -13% |
| 4 | Deepak Chahar | bowler | ₹2.00 cr | **₹6.10 cr** | high | recent IPL matches (22) +39%; previous auction price (₹9.25 cr) +23%; auction purse size (130) +9% |
| 5 | Travis Head | batter (OS) | ₹2.00 cr | **₹5.60 cr** | high | recent IPL matches (27) +84%; IPL strike rate (170) +54%; years in T20 (14) -13% |
| 6 | Shimron Hetmyer | batter (OS) | ₹2.00 cr | **₹5.60 cr** | high | recent IPL matches (20) +38%; recent strike rate (168) +33%; IPL strike rate (149) +33% |
| 7 | Matheesha Pathirana | bowler (OS) | ₹2.00 cr | **₹5.45 cr** | high | recent IPL matches (13) +39%; previous auction price (₹18.00 cr) +30%; auction purse size (130) +8% |
| 8 | Nehal Wadhera | batter | ₹2.00 cr | **₹5.40 cr** | high | recent IPL matches (21) +37%; overseas player (no) +10%; recent IPL runs per match (21) +9% |
| 9 | Mustafizur Rahman | bowler (OS) | ₹2.00 cr | **₹5.00 cr** | high | previous auction price (₹9.20 cr) +26%; recent IPL matches (3.00) -15%; recent death-overs economy (7.35) +17% |
| 10 | Pathum Nissanka | batter (OS) | ₹2.00 cr | **₹5.00 cr** | high | IPL strike rate (159) +66%; recent IPL runs per match (28) +14%; T20 matches played (137) -11% |
| 11 | Tushar Deshpande | bowler | ₹2.00 cr | **₹4.90 cr** | high | recent IPL matches (17) +46%; IPL strike rate (150) +31%; years in T20 (8.94) -8% |
| 12 | Shahrukh Khan | allrounder | ₹2.00 cr | **₹4.55 cr** | high | recent IPL matches (16) +39%; career dot-ball % (18) +9%; years in T20 (11) -8% |
| 13 | Lockie Ferguson | bowler (OS) | ₹2.00 cr | **₹3.60 cr** | high | IPL strike rate (153) +51%; recent IPL matches (7.00) -10%; years in T20 (9.95) -9% |
| 14 | Jacob Bethell | allrounder (OS) | ₹2.00 cr | **₹3.50 cr** | high | recent death-overs economy (3.18) +17%; recent boundary % (20) +11%; overseas player (yes) -10% |
| 15 | Rachin Ravindra | allrounder (OS) | ₹2.00 cr | **₹3.25 cr** | high | recent death-overs economy (6.20) +17%; overseas player (yes) -8%; recent strike rate (148) +8% |
| 16 | Tejasvi Singh | keeper | ₹2.00 cr | **₹3.15 cr** | low | recent IPL matches (2.00) -16%; overseas player (no) +10%; years in T20 (0.57) +9% |
| 17 | Nitish Rana | allrounder | ₹2.00 cr | **₹3.15 cr** | high | recent IPL matches (20) +43%; T20 matches played (178) -13%; years in T20 (11) -11% |
| 18 | Spencer Johnson | bowler (OS) | ₹2.00 cr | **₹3.15 cr** | high | recent death-overs economy (9.57) +9%; recent IPL matches (7.00) -8%; overseas player (yes) -7% |
| 19 | Navdeep Saini | bowler | ₹2.00 cr | **₹3.05 cr** | high | recent IPL matches (1.00) -17%; years in T20 (11) -9%; overseas player (no) +6% |
| 20 | Gerald Coetzee | bowler (OS) | ₹2.00 cr | **₹2.90 cr** | high | recent IPL matches (4.00) -15%; overseas player (yes) -5%; previous price vs purse (0.02) +5% |
| 21 | AM Ghazanfar | bowler (OS) | ₹2.00 cr | **₹2.90 cr** | high | recent IPL matches (11) +11%; recent death-overs economy (9.48) +9%; overseas player (yes) -6% |
| 22 | Prashant Veer | allrounder | ₹2.00 cr | **₹2.75 cr** | high | previous auction price (₹14.20 cr) +21%; recent IPL matches (6.00) -15%; overseas player (no) +7% |
| 23 | Mangesh Yadav | allrounder | ₹2.00 cr | **₹2.60 cr** | low | recent IPL matches (no data) -17%; previous auction price (₹5.20 cr) +11%; overseas player (no) +8% |
| 24 | Anrich Nortje | bowler (OS) | ₹2.00 cr | **₹2.60 cr** | high | recent IPL matches (3.00) -16%; auction purse size (130) +8%; overseas player (yes) -5% |
| 25 | Adam Milne | bowler (OS) | ₹2.00 cr | **₹2.30 cr** | high | recent IPL matches (1.00) -20%; years in T20 (16) -15%; recent wickets per match (1.35) +13% |
| 26 | Matt Henry | bowler (OS) | ₹2.00 cr | **₹2.30 cr** | high | recent IPL matches (3.00) -18%; recent wickets per match (1.30) +8%; IPL economy (12) -7% |
| 27 | Wanindu Hasaranga | allrounder (OS) | ₹2.00 cr | **₹2.10 cr** | high | years in T20 (9.10) -9%; recent IPL matches (11) +9%; T20 matches played (228) -8% |
| 28 | Ben Duckett | keeper (OS) | ₹2.00 cr | **₹2.00 cr** | high | recent IPL matches (0.00) -18%; T20 matches played (159) -13%; recent strike rate (160) +7% |
| 29 | Kwena Maphaka | bowler (OS) | ₹1.50 cr | **₹1.80 cr** | high | recent IPL matches (2.00) -20%; IPL economy (13) -7%; recent death-overs economy (10) +7% |
| 30 | Mahipal Lomror | allrounder | ₹1.50 cr | **₹1.75 cr** | high | recent IPL matches (0.00) -22%; years in T20 (8.94) -10%; overseas player (no) +7% |
| 31 | Matthew Short | allrounder (OS) | ₹1.50 cr | **₹1.50 cr** | high | recent IPL matches (3.00) -21%; T20 matches played (155) -12%; years in T20 (12) -8% |
| 32 | Abishek Porel | keeper | ₹30 L | **₹1.50 cr** | high | recent IPL matches (17) +83%; recent IPL runs per match (24) +19%; IPL strike rate (145) +14% |
| 33 | Jaydev Unadkat | bowler | ₹1.00 cr | **₹1.40 cr** | high | years in T20 (17) -22%; recent death-overs economy (6.89) +23%; recent IPL matches (11) +21% |
| 34 | Naman Tiwari | bowler | ₹1.00 cr | **₹1.25 cr** | low | recent IPL matches (no data) -15%; overseas player (no) +9%; auction purse size (130) +4% |
| 35 | Akash Madhwal | bowler | ₹1.00 cr | **₹1.10 cr** | high | recent IPL matches (4.00) -19%; overseas player (no) +8%; recent batting average (4.00) +6% |
| 36 | Dushmantha Chameera | bowler (OS) | ₹75 L | **₹1.10 cr** | high | auction purse size (130) +10%; recent death-overs economy (9.22) +8%; years in T20 (11) -8% |
| 37 | Karun Nair | batter | ₹50 L | **₹1.05 cr** | high | recent IPL matches (10) +31%; T20 matches played (128) -11%; years in T20 (14) -11% |
| 38 | Akash Deep | bowler | ₹1.00 cr | **₹1.00 cr** | high | recent IPL matches (6.00) -15%; overseas player (no) +9%; years in T20 (7.77) -8% |
| 39 | Luke Wood | bowler (OS) | ₹75 L | **₹90 L** | high | recent IPL matches (0.00) -21%; auction purse size (130) +9%; recent T20 matches (46) +8% |
| 40 | Zak Foulkes | allrounder (OS) | ₹75 L | **₹90 L** | high | recent IPL matches (0.00) -18%; recent death-overs economy (9.36) +7%; overseas player (yes) -6% |
| 41 | Ravi Singh | keeper | ₹75 L | **₹85 L** | low | recent IPL matches (1.00) -21%; overseas player (no) +11%; years in T20 (0.58) +9% |
| 42 | Rehan Ahmed | allrounder (OS) | ₹75 L | **₹85 L** | high | recent IPL matches (0.00) -20%; recent death-overs economy (9.71) +9%; overseas player (yes) -7% |
| 43 | Richard Gleeson | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -22%; recent death-overs economy (9.13) +9%; auction purse size (130) +9% |
| 44 | Ishant Sharma | bowler | ₹75 L | **₹75 L** | high | years in T20 (19) -22%; T20 matches played (154) -9%; IPL matches (117) -7% |
| 45 | Connor Esterhuizen | keeper (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -21%; overseas player (yes) -7%; recent death-overs strike rate (230) +6% |
| 46 | Blessing Muzarabani | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (2.00) -19%; recent death-overs economy (9.16) +9%; auction purse size (130) +8% |
| 47 | Rahul Tripathi | batter | ₹75 L | **₹75 L** | high | recent IPL matches (5.00) -18%; years in T20 (11) -12%; T20 matches played (134) -9% |
| 48 | Umran Malik | bowler | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -20%; overseas player (no) +7%; recent death-overs economy (no data) -5% |
| 49 | Kamindu Mendis | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (5.00) -20%; overseas player (yes) -8%; years in T20 (8.14) -8% |
| 50 | Dishan Madushanka | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -20%; career boundary % (4.76) -8%; recent death-overs economy (9.89) +8% |
| 51 | Shivam Mavi | bowler | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -20%; years in T20 (8.67) -6%; overseas player (no) +7% |
| 52 | David Payne | bowler (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (2.00) -19%; recent death-overs economy (9.37) +9%; auction purse size (130) +8% |
| 53 | Kuldeep Sen | bowler | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -18%; time since last match (974) -7%; auction purse size (130) +7% |
| 54 | Mitchell Owen | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -20%; overseas player (yes) -8%; recent strike rate (190) -7% |
| 55 | Matthew Breetzke | batter (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (1.00) -20%; overseas player (yes) -8%; recent T20 matches (45) +6% |
| 56 | George Linde | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (3.00) -19%; T20 matches played (135) -11%; recent boundary % (18) +7% |
| 57 | Keshav Maharaj | bowler (OS) | ₹75 L | **₹75 L** | high | recent death-overs economy (6.22) +28%; recent IPL matches (0.00) -18%; overseas player (yes) -6% |
| 58 | Dian Forrester | allrounder (OS) | ₹75 L | **₹75 L** | high | recent IPL matches (0.00) -20%; overseas player (yes) -8%; career dot-ball % (35) -6% |
| 59 | Robin Minz | batter | ₹50 L | **₹75 L** | low | recent IPL matches (4.00) -16%; overseas player (no) +7%; auction purse size (130) +6% |
| 60 | Swapnil Singh | allrounder | ₹50 L | **₹50 L** | high | recent IPL matches (0.00) -17%; years in T20 (11) -10%; auction purse size (130) +5% |
| 61 | Sahil Parakh | batter | ₹30 L | **₹45 L** | high | IPL strike rate (139) +12%; recent IPL matches (4.00) -10%; years in T20 (0.64) +11% |
| 62 | Arshin Kulkarni | allrounder | ₹30 L | **₹35 L** | medium | recent IPL matches (2.00) -12%; auction purse size (130) +5%; years in T20 (2.63) +5% |
| 63 | Danish Malewar | batter | ₹30 L | **₹35 L** | low | recent IPL matches (2.00) -13%; years in T20 (0.66) +12%; recent strike rate (148) +7% |
| 64 | Krish Bhagat | allrounder | ₹30 L | **₹35 L** | low | recent IPL matches (3.00) -12%; years in T20 (0.66) +8%; recent death-overs economy (8.91) +6% |
| 65 | Aman Khan | allrounder | ₹30 L | **₹35 L** | high | recent IPL matches (0.00) -19%; recent death-overs economy (8.43) +11%; recent death-overs strike rate (202) +8% |
| 66 | Satvik Deswal | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -17%; overseas player (no) +5%; recent death-overs economy (no data) -4% |
| 67 | Vihaan Malhotra | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; recent strike rate (157) +7%; overseas player (no) +6% |
| 68 | Kulwant Khejroliya | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (2.00) -12%; years in T20 (8.93) -10%; IPL economy (11) -6% |
| 69 | Daksh Kamra | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -17%; overseas player (no) +5%; recent death-overs economy (no data) -4% |
| 70 | Luvinith Sisodia | keeper | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; recent strike rate (155) +6%; years in T20 (7.81) -5% |
| 71 | Onkar Tarmale | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -16%; overseas player (no) +5%; recent death-overs economy (no data) -4% |
| 72 | Amit Kumar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -16%; overseas player (no) +5%; recent death-overs economy (no data) -4% |
| 73 | Yudhvir Singh | allrounder | ₹30 L | **₹30 L** | high | recent IPL matches (4.00) -11%; IPL economy (11) -8%; years in T20 (7.09) -7% |
| 74 | Vignesh Puthur | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (5.00) -10%; career batting average (0.00) +7%; recent death-overs economy (no data) -6% |
| 75 | Emanjot Chahal | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -17%; career batting average (0.00) +11%; auction purse size (130) +6% |
| 76 | Pyla Avinash | batter | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -17%; overseas player (no) +5%; recent death-overs economy (no data) -4% |
| 77 | Praveen Dubey | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (1.00) -18%; years in T20 (8.94) -10%; recent strike rate (144) +7% |
| 78 | Vishal Nishad | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -17%; overseas player (no) +5%; recent death-overs economy (no data) -4% |
| 79 | Ajay Mandal | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -19%; recent strike rate (164) +9%; years in T20 (8.94) -8% |
| 80 | Atharva Ankolekar | allrounder | ₹30 L | **₹30 L** | medium | recent IPL matches (0.00) -18%; overseas player (no) +5%; recent death-overs economy (no data) -4% |
| 81 | Mohammed Izhar | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -17%; career batting average (1.00) +5%; overseas player (no) +4% |
| 82 | Mayank Markande | bowler | ₹30 L | **₹30 L** | high | recent IPL matches (3.00) -11%; years in T20 (8.92) -11%; recent T20 matches (3.00) -5% |
| 83 | Mayank Rawat | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; overseas player (no) +4%; recent death-overs economy (no data) -4% |
| 84 | Ruchit Ahir | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -18%; overseas player (no) +5%; auction purse size (130) +4% |
| 85 | Kuldip Yadav | bowler | ₹30 L | **₹30 L** | low | recent IPL matches (0.00) -17%; overseas player (no) +4%; overs bowled per match (3.56) +4% |
| 86 | Macneil Noronha | allrounder | ₹30 L | **₹30 L** | low | recent IPL matches (no data) -16%; overseas player (no) +5%; recent death-overs economy (no data) -4% |
