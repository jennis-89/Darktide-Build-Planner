/* ==== Community builds, phase B: accounts (Discord login), saved builds, profiles, reports, moderation ====
   Talks to /api/* (Cloudflare Pages Functions + D1). Off the real site (the staging copy, a local file) it runs on
   a sample world kept in this browser, with a pretend login, and says so on the page. */
(()=>{
const SAMPLE_SEED=[{"id":"sarb0xyz","c":"arbites","b":"z7ZRPb-M2EMW_ivBOLTAFLNmOZN52vds_QNM1KjSXwAjG0lgmRJECRcUxAn_3gnY2TbDZNHso2kNvmuFwSL3fG96jggL7jQ4ygDBA3eMWKiVsudPmAIVy56o2ueTRJGzrpBz73sswaGeTcqfF1CB07FsovPds75LLNrn6JXnLNg4t1ITgnTFQxYSwF26htmwGIVReh8dg6KV6DDYmXvRn3eySK2cCNxJjZ6GCH-X0H-mR8KnvnQ-j1UN4Yf1I6Fw9QF3fw3InUPjAHTeSfLdkzz1XkrzznRu91MlHK52W4XsQwqGPtXXXxIB9IwEK1cMWEG7ZQGVzQi9Rlnjkkb4445Kt5uqVjt2p4Cv91oReV63UUNfzOaUFTS8oXdA8p3RORU5pTllK6YyygrIFZVMqKL2gbEbZnIoZZRMq5pTlNKU8p2lOswXNJpRPaLqgNKViuiZwFYU7EjY8yPKEY06Qu-D5XXlG1w9QBWEPZUdjCLXebqEwA8GzbaFmE4JY6aKXqh274cY1_mBv5E6qMTgPQuN7KHwsz59XUFlEXIqBun5O-TnTNWEIHE6uPct6dtFKrATPQUfiMfFBtmIrGaDyBWHp3b5Ols4G7x58t3J78cmnMfRjgLqI5mm4k9K4SGIwLtz0XnfsDziv_ObixKjrNcG4eH4nRk4u_HcG5_-J-EfN8CY3Hk-Wb-JMPrHBe2dCstJDcOYv4D-5en-wPzzl_rzua4R_lbBjk6y8u9OdDocXKa9GW4XRv2SBVxD_aLj9Brxbw-2b0f5hD9G62jZ_33h8rP1G0mXgjTYnUWJ46T5HFxPC0hnDQTw_yPm7GMd1UvYSeRWTp5C_EPmJpOso4XB-F84zT6hGfxJ0AwUQNrefH8P-lG7P6QA1i9K8Eq5j4j_TZX08_gk","t":"Shock maul crowd control","d":"Stagger the horde and keep the team's backline safe.","g":["horde","support"],"age":172800,"opens":214,"up":87,"down":4,"w":"Shock Maul and Suppression Shield"},{"id":"sarb1xyz","c":"arbites","b":"z7ZRPb-M2EMW_ivBOLTAFLEW2ZN52vds_QNM1KjSXwAjG0lgWRJECRcUxAn_3gnI2TbDZNHso2kNvmuFwSL3fG96jhAK7beNlAGGAusctVEzYcdfoIxSKvS3b6JJHHbGpomLseyfD0FgTFftGdAVCx66FwnvH5i66bKOrX6K3bGPfQs0IzmoNlc8IB-EWasd6EELpGv8YDL2Uj8FWh4v-3NT76Mpqz7WE2Boo70aZ_iM-ET71vXV-NM3gX1g_ETpbDVDX9zDcCRQ-cMe1RN-t2HHPpUTvXGdHJ1X00UjXyPA9CP7Yh9qqq0PArhYPhfJhCwi3rKGSOaGXIEs48kRfnHHJpuHylY7dVPCVfhtC35StVFDX8YLmc4ozipeUZxTnlMQUzylO6WJByQUlOeWULClJKZ9TntKS5hklc0oySpeUzOgioyyjbEbpjC6WFM8oXWwIXAbhToQtD7KacMwJcucdvyvO6PoBKiccoMyoNaFqdjsopCA4Ni1UOiOIkS54qdyzHW5s7Y7mRu6kHL11INSuh8LH4vx5BZUExIVoqOvnlJ8z3RAGz35y7VnWs4vWYsQ79k0gHhIfZCemlAEqWxJWzh6qaGWNd_bBd2t7EBd9Gn0_eqhFME_NnRTaBhKDtv6md03H7ojzym82TIy63hC0Ded3omVy4b8zOP9PxD9qhje58TRZvg4z-cQG76320boZvNV_Af_JVoej-eEp9-d1XyP8q_g962jt7F3TNf74IuX1aEo_upcs8AriHzW334B3p7l9M9o_zDFYtzH13zceH2u_kXThedvoSZQQXtrP0WJGWFmt2YvjBzl_F225iopeAq989hTyFyI_kXQTJBzO78J55gnl6CZBt1AAYXv7-THsp3R7TnuoNEjzSrgJif9Ml83p9Cc","t":"Elite breaker","d":"Built to drop maulers and ragers fast.","g":["elite","havoc"],"age":781200,"opens":103,"up":12,"down":0,"w":"Shock Maul and Suppression Shield"},{"id":"sarb2xyz","c":"arbites","b":"z7ZRPb9s4EMW_ivBOu8AUsBQ7knlr3e4foNkaK2wugRGMpbFMiCIFiopjBP7uC9ppNkHTbHpYbA-9aYbDIfV-b3iHCgrs1zrIAMIAdYcbqJSw4U6bPRTKrava5IJHk7Ctk3Lsey_DoJ1Nyq0WU4PQsW-h8M6zvU0u2uTy9-Q12zi0UBOCd8ZAFRPCTriF2rAZhFB5HR6CoZfqIVibeNHfdLNNLp0J3EiMnYUKfpTjf6QHwqe-dz6MVg_hmfUDoXP1AHV1B8udQOE9d9xI8tOCPfdcSfLWd270UicfrHRahp9BCPs-1tZdEwP2jQQoVPdbQLhhA5XNCL1EWeKRB_rijAu2mqsXOnbHgq_0WxF6XbVSQ13NZpQWlKWUzmmWU5FTOqX0nM7OKZtTVlBOaU7ZGWVTSmeUzaiYUZZTMaU5neU0nVOeUjahPKfphNKUijMqshWBqyjcgbDmQRZHHDOC3AbPb8sTun6AKgg7KDsaQ6j1ZgOFKQiebQs1nRDEShe9VG3ZDdeu8Xt7LbdSjcF5EBrfQ-FDefq8hMoi4lIM1NVTyk-ZrghD4HB07UnWk4uWYiV4DjoSj4n3shFbyQCVzwkL73Z1snA2eHfvu6XbiU8-jaEfA9R5NE_DnZTGRRKDceG697pjv8dp5Q8XJ0ZdrQjGxfM7MXJ04f8zOD8m4j81w6vceDhavokz-cgG75wJyVIPwZl_gP_q6t3evnnM_Wnd1wh_lLBlkyy9u9WdDvtnKS9HW4XRP2eBFxD_Yrj9Brwbw-2r0f5l99G62jb_3nh8qP1G0mXgtTZHUWJ44T5H5xPCwhnDQTzfy_mnGMd1UvYSeRWTx5C_EPmRpKso4XB6F04zT6hGfxR0DQUQ1jefH8P-mG5P6QA1jdK8EK5i4rvpsjoc_gY","t":"First Arbitrator run","d":"Forgiving picks while you learn the class.","g":["beginner"],"age":6487200,"opens":75,"up":54,"down":9,"w":"Shock Maul and Suppression Shield"},{"id":"sski0xyz","c":"skitarii","b":"zzZA7b9tAEIT_CjH1FDy-RG6nBClcuLEAN4JgnE5HmeDxgTvKliHwvweUEsdJEaRwkW5nFtjZ-S4wEIS2mbRvGhABcsELRBG17hr3BsHmeTBtdK9PDkSnfQvB-tg30X0b3enot7WeWkhM-ME5SBkTr1a3kFq7YAnjm-ldhNGad7F3kMtMdMMhQLY7YmxMaw-QbRkzSZknLBXzgknMpGKSU5VMFNOYVcl8xaximXJVscqYKuYls5IJVUG1YkGlWKxYKeY504Iq3hHaTLfUvQ726_W3nLDnyev15tZjDJCSeIX0J-eIQ1PXEGQgvO5bSBYTtrfdQso86yE8DUf_1j_ZszWnafAgjn6E4NvmNj5CEsINC-nOOmuX4ZNg_0lxvn55XDB-yFh7Ez00tbO_Ir543Z-vGY_Rx_U_RMxEcMME-dGGMCcP2V6whwDE_uUnvPFqtzd7gmQz_yp3i_HfXNnN83c","t":"Arc line holder","d":"Holds a corridor while the team shoots.","g":["horde","support"],"age":183600,"opens":235,"up":22,"down":1,"w":"Shock Maul"},{"id":"sski1xyz","c":"skitarii","b":"zzZC9bttAEIRfhZh6iuOJFI_bKUEKF24swI0gGKfTSSZ4_MGRsmUIfPeAUuI4KYIULtLtzAI7O98FDoKhrkYbqwrEALngBZISB9tU4Q2C9XPn6uTengKIxsYagtWxrZL7OrmzyW9rO9YQRcQuBIhRxKu3NeRgw-AJF6vxXQy9d-9iFyCXiWi6_QDZbIm-crXfQzZ6wVwzVTSapmBumC6YGpYZl5ql4rKkUcyXLEpqxVwxLagzloalZrlgoVhk1IbGsDBcKGrmxZawbrzF7uzgv16fywl_HqNdrW9F-gFiiFdIewqB2FeHAwQZiGjbGpIpwre-mVG5Z9sNT90xvrVP_uzdaewiiGPsIfi2vo2PEE2Ebkbd-OD9PHwS7T8xTtcvjzPHDxmr6JKH6hD8r4gv0bbna8Zj8nH9DxETMYRuhPxoQ7hThGwu2EEAYvfyE15_teubPUKyiX-V29n4b65sp-k7","t":"Ranged specialist","d":"Picks off specials from range.","g":["special","elite"],"age":792000,"opens":124,"up":4,"down":0,"w":"Shock Maul"},{"id":"sski2xyz","c":"skitarii","b":"zzZC9bttAEIRfhZh6irsTRVLbKUEKF24swI0gGKfTUSZ4_MGRsmUIfPeAUuI4KYIULtLtzAI7O98FDoKhrkYbqwrEALngBaKJ0jZVeINg89y5Orm3pwCisbGGYH1sq-S-Tu5s8tvajjVEEbELAVIo4tXbGlLaMHjCxWp8F0Pv3bvYB8hlIpruMEC2O6KvXO0PkG2haBQXikvFQnOlaTKmzBSzgmZFrakVs4x5zlSzMCxyLjUXhivFPKVe0ORcFsyZG-qC-Yom3RHWjbfUvR381-tvS8Kfx2jXm1uPfoAUxCukPYVAHKqyhCAFEW1bQ1JF-NY3Myn3bLvhqTvGt_bJn707jV0EcYw9BN82t_ERYojQzaQbH7yfh0-C_SfF6frlccb4IWMdXfJQlcH_ivgSbXu-ZjwmH9f_EDERQ-hGyI82hDtFyPaCPQQg9i8_4fVXu77ZIySd-Fe5m43_5spumr4D","t":"Steady starter","d":"A safe set of picks for new players.","g":["beginner"],"age":6498000,"opens":96,"up":18,"down":6,"w":"Shock Maul"},{"id":"svet0xyz","c":"veteran","b":"zzZHNittAEIRfRdS5DvqZke2-hZCDSQIBQwgYE0ZSyxiNJTGS7WyE3z3ITnbZGPaUQ25dRdPV_fWEEoKzjhpcC2KATDhDEqJ2x4N_guBLd9EQbS5dqEAcXWgg2JSurVyIPjfRer2OXve4sYHEROi8hyxj4qKugdTOD0qU4TA-i6HX8lkUHjJdiWNXDZDtjugPZaMVZGty2pg2YZbQrGhoLRdMMma0Oe2SxjBdMVkxNTQxM8s0ozU0CZMlFwumOfOEWU6bcWGZJrSrHeHK8R5auEHf31azhP4Yg3u3uZ_RD5AlcYG0J--J6lDXEBgQwbUNxMSEtnqccQVtde8q_V5o-Kmh0QBiH3oIPmzu5VdISvhuhh1cu58PnF6Ar9vatWN4ij65YX9qX6B_nG2n_kb9W_TY9wj-b6JzqV71VeC_-PBD0JUYfDdCfgcS5SlAthMKCEAU5z88-5vd3O0RYq58U-5m47-ZsrtefwE","t":"Marksman elite hunter","d":"Long-range picks on gunners and elites.","g":["elite","special"],"age":194400,"opens":256,"up":9,"down":3,"w":"Power Sword"},{"id":"svet1xyz","c":"veteran","b":"zzZHBittAEER_RdS5DhppZNl9CyEHkwQChhAwJoyktjEaj8xItrMR_vcgO9llY9hTDrl1FU1X9-sRNQRnHTS6AKKHjDhDDLF1h71_guBLd9GYrC5dbEAcXGwhWNUuNC4mn9tkuVwmr3vc0EJSInbeQ-YpcVHXQrbO90rUcT88i_6o9bOoPGS8Eoeu6SHrDXHc1602kHVuaGcsaS0LQ7ugSWmZ06Y0C1rDLGe2oClYFixnNHMWc2aGecFiRmOYZSxL2jnzGYuUBfN8Q7h6uGdWrtf3t80KQn8M0b1b3a849pA5cYGEk_dEs99uIbAgogstxKaEBj1MtKIG3blGv1caf2psNYLYxSMEH1b38iskI3w3sY4u7Kb7xhfey7B1YYhPySfX707hhfnHyXbqb9C_JY99j9z_BjqV6lVfBf6LBz8EXYnedwPkdyBRnyJkPaKCAER1_sPzeLPbuz1A7JVvys1k_DdTNtfrLw","t":"Squad support","d":"Keeps the team topped up and moving.","g":["support"],"age":802800,"opens":145,"up":31,"down":2,"w":"Power Sword"},{"id":"svet2xyz","c":"veteran","b":"zzZHNittAEIRfRdS5DvoZWXbfQsjBJIGAIQSMCSOpZYzGIzGS7WyE3z3ITnbZGPaUQ25dRdPV_fWECoKzjhqsBzFAJpwhCdHY48E9QfClu2iINpcu1CCONrQQbCrraxuiz220Xq-j1z12bCExETrnIMuYuKhtIY11gxJVOIzPYui1ehalg0xX4tjVA2S7I_pD1WoN2ZoF85hmxaxgntAYZjQ0MfMl8wULpiumhiZhkjHNWORMVswNs4RZzjRhsWCSMF8xS5mmLAqa5Y6w1XgPLe2g72-r5YT-GIN9t7mf0Q-QJXGB-JNzRH1oGggMiGB9CzExoV6PM66gXve21u-lhp8aWg0g9qGH4MPmXn6FpITrZtjB-v184PQCfO0b68fwFH2yw_7kX6B_nG2r7kb9W_TY9wj-b6JzqU71VeC_-PBD0JUYXDdCfgcS1SlAthNKCECU5z88-5vd3u0RYq58U-5m47-ZsrtefwE","t":"Havoc frontliner","d":"Tough enough for high Havoc ranks.","g":["havoc","horde"],"age":6508800,"opens":117,"up":6,"down":1,"w":"Power Sword"},{"id":"szea0xyz","c":"zealot","b":"zzZJLi9RAFIX_Sjjrs8ir8ri7YVDshSCMuGkaqSTVbUjlQSWZ0Qn575KOjowtrly4u-dwuefer2pBCcGz0bafQIyQBY-QgDjrtrbfIPj4Ze4q47x3um2NA9Fq10Bw7-ayHr33jXc4eDdNemogPuF6ayGZTzwZ3UDO2o6GKF09vYhxMOWLKCxkWYm2r0bI8UQMddmYCnKMA0YRQwY-04wxg5BBxkBRMUmoQkYMAyaKUcAgZ5owUgwzJsx8hjnTnCpnmDLJqRRTxdQ_Ebqc9shCj-b-upgizNfJ6buH_YhhhGTEE6SbrSWq-nyGIAbhdNdAYp8wnWk3YM505qIr87kw7tm45srj4gYI3jzs5SdISNh-w-10d9nOW34h_zC7i57qvvPeWv0K-p2bTFvrnfrB-0PjLfjfiW6lsca8ivxXr3wTthLj9rnkRyhRzg5yXFBAAKJ4_El1uNrNbk-QeOVf5Wkz_pspp3X9Dg","t":"Frontline crowd control","d":"Charge in and keep the horde busy.","g":["horde","havoc"],"age":205200,"opens":277,"up":87,"down":4,"w":"Thunder Hammer"},{"id":"szea1xyz","c":"zealot","b":"zzZJPa9tAEMW_injnd9Dqf-cWQkp9KBRSejGmrKSxI7SSzEpK2hh99yK7TUlceuqht3mPYd7Mb_eECoJntW6YQIyQEx4hhtjbrnHfIfj8MPe1-uCD7Tr1IDrrWwhu_Vw1Y_CxDTab4KrJTi0kJPzgHKQIiSe1LWRv3ahE5ZvpRYxHrV5E6SCnheiGeoRsd8SxqVqtIduEiaGJaELmBU3KLGPOmHHMPGVkmKU0BWPDLGf6jnHIPGMRsoiZJoxTRjnTglHIKGZKk9GYHWGr6ZJZ2lFvz5ulhH6bvL25v1xxHCEF8QTpZ-eIutnvIUhAeNu3kCQktNduJea114Ot9Wup_ll9ewZy8EcI7u4v5RdIRLhh5e1tf1jvO_1m_mn2Bzs1Qx-8d_YV9Rs_adfYC_ZN8IfGa_Jvka6lOtVXkf_qma_CFmJcf5f8DCWq2UO2J5QQgCgff1E9nu32Yk-QZOFf5W41_pspu2X5AQ","t":"Boss and elite killer","d":"Big single hits for monstrosities.","g":["boss","elite"],"age":813600,"opens":166,"up":12,"down":0,"w":"Thunder Hammer"},{"id":"szea2xyz","c":"zealot","b":"zzZLNatxAEIRfRdS5DvqX3DdjYrKHQMAhl2UJI6l3LTTSipFkJxZ696BV4uBsyCmH3LqKpqv7m5lRQvCixp5HEANkxhMkII6mre03CD49Tl2lzntv2lYdiNa4BoI7N5X14H1ovN3Ou2oyYwPxCXe2FpL7xLOaBnI0dlCidPX4KoZey1dRWMi8EO25GiD7A9HXZaMVZB8HjCJmOWOmKYOQOSOGzFIGPhNmCYOcQcI8YpgxZZgwCpjdMMkZBkxiZhnThMkN85CRzyw-EKYct8TCDHp32Ssh9OvozO3DdkM_QHLiGdJN1hJVfTxCEINwpmsgsU9op-3Ky2mnJ1Ppl0Ldi7rmguPkegjePWzlZ0hI2PNK25nutF43_yL-cXInM9bnzru35g3zWzdqW5sN-s77Q-M199-BrqVa1TeR_-qRr8IWYlj_lvwIJcrJQfYzCghAFE8_qfYXu9nsERIv_Ks8rMZ_M-WwLN8B","t":"Easy zealot","d":"Forgiving talents for learning the class.","g":["beginner"],"age":6519600,"opens":138,"up":54,"down":9,"w":"Thunder Hammer"},{"id":"sogr0xyz","c":"ogryn","b":"zzZDNa9tQEMT_FTHnOUiy9KTsrQ4l-JCTIRfHlCdpbYSePniSkrpG_3ux3aYflNBLobedYdnZ-Z1RQtAf_akDMULOeIFExMG2tTtBsJ6dOwX3bi5AtNY3EDxj7eduCraDlrV1zwgem2AT_LJqpwYSEr53DpKHxKvaBnKwblSi9PX0JsZByzdROMh5Idq-GiG7PTHUZaMVZJfFTJkxipmmjJnecZXQGBqamHnGbMUVTcQsYpIyN4wipjmTjCZkkjMKGRnmKVNDk9PcMTZ7wpbTLbKwo95fH0sJ_Tx5-2F7KzGMkJx4hXSzc0RVHw4QJCC87RpIEhLaaXtB5rXTo630U6H-i_pGPYijHyD4uL2NT5CYcP0FeKtO9TL8A-a_w1yu_x4vNH_Ke_Da2apWHzzYuZucTj9y186OU9-317jNJvjj7l8EL8To-gnyrS9Rzh6yO6OAAETx8h3ucLWbmz1BkoXvyv3F-G-u7JflKw","t":"Shield wall","d":"Taunt and hold the line for the team.","g":["support","horde"],"age":216000,"opens":298,"up":22,"down":1,"w":"Bully Club"},{"id":"sogr1xyz","c":"ogryn","b":"zzZBLi9tAEIT_iqhzHSR59Ni-xUtYfNiTYS9eE0ZS2wiNHoyk3ThG_z3YTjYPwpJLILeuounq-s4oIeiP_tSBGCFnvEAi4mDb2p0gWM_OnYJ7NxcgWusbCJ6x9nM3BdtBy9q6ZwSPTbAJflm1UwMJCd87B8lD4lVtAzlYNypR-np6E-Og5ZsoHOS8EG1fjZDdnhjqstEKsotixjQhV8xiJkyZMTJcGRqmMdOIaco8YxbRGGYrJhmjiEnMNGQUMk8Z3TFKmRpmIdM75smesOV0SyzsqPfXvxJCP0_eftjeOgwjJCdeId3sHFHVhwMEBoS3XQMxIaGdthdiXjs92ko_Feq_qG_Ugzj6AYKP29v4BIkJ1194t-pUL8M_QP47y-X67_EC86e8B6-drWr1wYOdu8np9CN37ew49X17jdtsgj_u_kXwQoyunyDf-hLl7CG7MwoIQBQv3-EOV7u52RPELHxX7i_Gf3NlvyxfAQ","t":"Big gun, big friend","d":"Ranged damage for clearing specials.","g":["special"],"age":824400,"opens":187,"up":4,"down":0,"w":"Bully Club"},{"id":"sogr2xyz","c":"ogryn","b":"zzZBLi9tAEIT_iqhzHSR5JMt9i5ew-JCTIRevCSOpbYRGD0bSbhyj_x5kJ5sHYcklkFtX0XR1fVcUEHRnf2lBDJArniERcbJN5S4QbCfnLsGDm3IQjfU1BE_Y-qkdg32vRWXdE4IPdbALflm1Yw0JCd85B8lC4kVtDTlZNyhR-Gp8FUOvxavIHeQ6E01XDpDDkeirotYScljHNCENE0Yx10wSplwx2XBlGDONmaZcR0wjmoQmo1kzS5lkjCKmIdMNow03NDHNinHE1BwJW4z3wNwO-nB7KyH08-jtu_29Qj9AMuIF0k7OEWV1OkFgQHjb1hATEtpqswDz2urZlvopV_9Ffa0exNn3ELzf38ePkJhw3YK7Uae6DP-A-O8o59u_54XlT3mPXltbVuqDRzu1o9PxR-7W2WHsuuYWt9sFf9z9i-CZGFw3Qr71JYrJQw5X5BCAyJ-_w-1vdn23R4iZ-aY8LsZ_c-U4z18B","t":"Bonk the boss","d":"Heavy hits to take down monstrosities.","g":["boss","elite"],"age":6530400,"opens":159,"up":18,"down":6,"w":"Bully Club"},{"id":"spsy0xyz","c":"psyker","b":"zzZE7b9tAEIT_ijD1FOLx6e2S2AZSpBKgRhCCI3kUCB4fuaMs2wT_e0DTkZE4SZUi3c5gsbP77YQCgsE_NcaB8JAJD5CAqHRb2ycIPlr9bDb3vSvMZnfpXQmi1a6B4NbUbe83X5rN5_3md316bCBbwvXWQrItcTG6gVTaekMUrh6vwg-muIrcQqaZaPvSQw5HYqiLxpSQQ8yMihGjmCFTBgFVxISBYhIySKhSpinDkCpjGjOMmMRUCdOMoWKSUd0wyJgohgnTLZObI6GLcQ3MtTefXtaKCfM4Ov1ht54weEhGXCDd2VqirKsKggiE010DibaE6Uy7QHOmMyddmq-5cc_GrXRPboDgbreWe4gibL8gd7o7LcdNb9j3fV360dXNlemoq-qN_d23c931j6_w_9j9_gO_ol1KY435Kf3fPv1d5Ex424-Q12iiODvIYUIOAYj84Qfm4cVuVnuERDP_Ko-L8d9MOc7zdw","t":"Crowd lockdown","d":"Control packs so the team can clean up.","g":["horde","support"],"age":226800,"opens":319,"up":9,"down":3,"w":"Blaze Force Sword"},{"id":"spsy1xyz","c":"psyker","b":"zzZE7b9tAEIT_CjH1FBKPr2yX2A6QIpUANYIQHMmjQPD4yB1l2Sb43wOajozETqoU6XYGi53dbycUEAz-sTEOhIdMuIdsiUq3tX2E4JPVTyb43LvCBLtL70oQrXYNBLembnsffG2CL_vgvT49NpAN4XprIdmGuBjdQCptvSEKV49X4QdTXEVuIdNMtH3pIYcjMdRFY0rIQTFlwohRzIxbxZhqy0QxjBmmTFOGGZOUqWIaUymmCZOEaUYVMvxAFTHaMNoyihgyCamSI6GLcQ3MtTc3z2vFhHkYnf64W08YPCQjLpDubC1R1lUFQQTC6a6BRBvCdKZdoDnTmZMuzbfcuCfjVronN0Bwt1vLPSQkbL8gd7o7LcdNr9j3fV360dXNlemoq-qV_d33c931Dy_w_9j99gO_o11KY435Jf3fPv1N5Ex424-Ql2iiODvIYUIOAYj8_ifm4dluVnuERDP_Ko-L8d9MOc7zDw","t":"Special sniper","d":"Deletes specials before they reach you.","g":["special"],"age":835200,"opens":208,"up":31,"down":2,"w":"Blaze Force Sword"},{"id":"spsy2xyz","c":"psyker","b":"zzZE7b9tAEIT_ijD1FOLrjtkusR0gRSoBagQhOJJHgeDxkSNl2Sb43wOajozETqoU6XYGi53dbyfkEPTDY209iAEy4R4SEKVpKvcIwSdnnuzmc-dzu9ldOl-AaIyvIbi1VdMNm6_15st-816fGWvIlvCdc5B0S1ysqSGlcYMlcl-NVzH0Nr-KzEGmmWi6YoAcjkRf5bUtIIeEKeOEMYOIKmKgGDGkjqipGAUMNaOIOqXWDFOGHxjF1IoqYaioFHVCpRmFVCkDTRUeCZOPa2BmBnvzvFZC2IfRm4-79YR-gKTEBdKenSOKqiwhiEF409aQeEvY1jYLNG9bezKF_ZZZ_2T9Svfkewjudmu5h4SE6xbk3rSn5bjpFfu-q4ph9FV9ZTqasnxlf_f9XLXdwwv8P3a__cDvaJfSOmt_Sf-3T38TOROD60bISzSRnz3kMCGDAER2_xNz_2zXqz1C4pl_lcfF-G-mHOf5Bw","t":"Beginner psyker","d":"Simple picks that keep peril in check.","g":["beginner"],"age":6541200,"opens":180,"up":6,"down":1,"w":"Blaze Force Sword"},{"id":"shiv0xyz","c":"hivescum","b":"zzZBPa9tQEMS_iphLL1OQ9CRL3lsSQumhUDDkYkx5ktaO0NMfnmQ7qdF3L7ZbN-2h9NBDbzvDsrPzO6GE4Lk-6FjuWxAj5IQDJCK2tq3dKwT3fafByh5BtNY3EDw8137vd9p378bgUxN8fAreLNmpgYSE752D5CFxVNtAttaNSpS-nm5iHLS8icJBTjPR9tUIWW-IoS4brSDrlAlzmpRLGmaMuWDEKKJZMFoyypktaSKakFHK2DDKuIgZ5zQJjaGJuTDMMqYhk5BxuCFsOV3jCjvqw-WplNCXydu71bXAMEJy4gjp9s4RVb3dQpCA8LZrIElIaKftGZPXTne20i-F-q_qG_Ugdn6A4HF1HZ8gMeH6M-RWnep5-Iecfwc4X_7cnQn-kuOm4HM9Tr37GfWhr46v3ft7b7uXW9Tbvb9Im4nR9RPkezmi3HvI-oQCAhDF4QfJ4WI3V3uCJDP_KDdn47-5spnnbw","t":"Close-range brawler","d":"Fast melee for packs and elites.","g":["elite","horde"],"age":237600,"opens":340,"up":87,"down":4,"w":"Bone Saw"},{"id":"shiv1xyz","c":"hivescum","b":"zzZDNittAEIRfRdQllwpoNLJk9213WUIOgYBhL8aEkTT2Co1-mJHt3Ri9e5CdOJscQg455NZVNF1d3xklBM_10Yby0IIIkDOOEEXsTFu7Vwju-85Ga3MC0RrfQPDwXPuD39u-exeiT0308Sl6s2TGBhITvncOsoyJkzUNZGdcsETp6_EmwmDLmygc5DwRbV8FyGZLDHXZ2Aqy0VxQcUm9YM6EKXXGFVVCtaRWVBl1zIwqpVpR5cwSZorJinnMXFFrZitmmjpnorlQW8KU4zWuMME-XJ5aEPZl9OZufS0wBMiSOEG6g3NEVe92EKQgvOkaSBoTtrPtjMnbzu5NZb8U1n-1vrEexN4PEDyur-MTJCFcP0NurbN2Hv4h598BTpc_9zPBX3LcGH2uw9i7n1Ef-ur02r2_96Z7uUW93fuLtIkIrh8h38sR5cFDNmcUEIAojj9IDhe7udojJJ34R7mdjf_mynaavgE","t":"Havoc runner","d":"Built for higher Havoc ranks.","g":["havoc"],"age":846000,"opens":229,"up":12,"down":0,"w":"Bone Saw"},{"id":"shiv2xyz","c":"hivescum","b":"zzZBLi9tAEIT_iqhLLhWQRpIffdtdlpBDIGDYizFhJLW9QqMHM7K9G6P_HmwnziaHkEMOuXUVTVfXd0IJwXN90FDuWxABcsIBkhBb29buFYL7vtNoZY8gWusbCB6ea7_3O-27dyH61EQfn6I3S3ZsIDHhe-cgi5g4qm0gW-uCEqWvx5sIg5Y3UTjIaSLavgqQ9YYY6rLRCrLOmXLOJGay5HzJZM6EJmUaM0lpmDFNmOZcMp1xltAkTA3nOfOYMxrD3HDBmaGJmWc02Yaw5XiNK2zQh8tTOaEvo7d3q2uBIUAWxBHS7Z0jqnq7hSAD4W3XQLKY0E7bMyavne5spV8K9V_VN-pB7PwAwePqOj5BDOH6M-RWnep5-Iecfwc4Xf7cnQn-kuPG6HMdxt79jPrQV8fX7v29t93LLert3l-kTURw_Qj5Xo4o9x6yPqGAAERx-EFyuNjN1R4h2cQ_ys3Z-G-ubKbpGw","t":"Learning Hive Scum","d":"Easy picks for a first run.","g":["beginner"],"age":6552000,"opens":201,"up":54,"down":9,"w":"Bone Saw"},{"id":"7BxkWVV4","c":"arbites","b":"z7VTJbtswEP0VYU4tMAdLlm2FtzRJ0RzSFhCaS2AEY2ksE6JIgqTsGIH_vaCUpFmaLkBR9NCbZuEs7z3NLVQggNxKBvaA4EHcwhZEirBjakGsSXlGqJwMD4a3XD0YVlYt1yCu0jmmR5gWmKWYTXGBWY7ZBIsZZgs8wvwI8wmmE8znmC9wWmAxx1mBsznOcZriNMdiirMU5wXOMlxkuJjiIl0iUBVA3B4QVuT5ZBhkhsA3wdFxCWKC4KwHUSDsQOheKYRartcgIAcER7oFkU8QWHO3BwGONTdU87XX0rIDhMZZEHBWjp-XIDKEhjoulQkgwCsTrq2THbk9jJGPJuIlrpYIykTMOlbM8WNNnVSxTbkxVZtcUK8S0nVS9tY69l4anZQbyaoGhI5cCwLeOdI3yUWbXJ4nv_KMQjvubZQCUUwQVir2_iCbTXJpVKBmmMVoEMH1PPCaHhA-WWtc6LX04TvxA0Jn6rjWLWjqGAScUkcNJ29OyJGlipNj15necZ2cae4k-7eAEPY25tZdEw1yDUfUqrsngLAlBSKbIViO-8aWB3zR472i9jfqrxW1r9ReIvhAYRDzWH1E6TNrDo6CjItHxymvWVeRyWidOLOrkxOjgzN3uH42O3bJpz7YPoCYT6IKVckKxNVTtJ9iuzwMwmvij_FIEmc3gV0nNQXjItGh6fU3FZzdUBVHG4Vwfp68kv4a-2XvA0nNdfJeuu_zf8oUNt7KENi9SJj9SAB_jpyXxH_R-yhsqZufF-4fcn-B--OuMyNCZTDWxgYDofc-Wkklw_5OC4-EcmHuI08pfwbxM0CXEUA_3ozxHiBUvRvgXIGAYPpmo9nHQ7va3t8qO8SjACpjVG12keMAIo9ItcO92sotP3PW7rrptWbn7wPLGPqLbXygqM3faxIfOW74uX-lTNV-a7F8rO6_eVH_39F_644iVKZb0Tin2cHh8BU","t":"Shield Slammer","d":"Get 10 stacks of Forceful use Break The Line to proc Arbites Vigilant then use Shield Special to Insta Re-Stack Forceful","g":["horde","beginner"],"age":3600,"opens":1,"up":1,"down":0,"w":"Shock Maul and Suppression Shield","owner":"seedNik"}];
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const VOTES="dbp.votes", EDITING="dbp.editing", VOTER="dbp.voter", SAMPLE="dbp.sample.v4", SESS="dbp.sample.session";
/* Sample data only ever appears off the real site. Add a custom domain here if the site gets one. */
const PROD_HOSTS=[]; const PROD=/\.pages\.dev$/.test(location.hostname)||PROD_HOSTS.includes(location.hostname);
const BASE_TITLE=document.title; let NAV=0;
const rnd=n=>{const a=crypto.getRandomValues(new Uint8Array(n));let s="";for(const x of a)s+="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"[x&63];return s};
const rid=()=>{const A="23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ"; return [...crypto.getRandomValues(new Uint8Array(8))].map(x=>A[x%55]).join("")};
const voter=()=>{let v=LS.get(VOTER,null); if(!v){v=rnd(24); LS.set(VOTER,v)} return v};
const clsId=()=>Object.keys(CLASSES).find(k=>CLASSES[k]===cls);
const cname=c=>(CLASSES[c]&&CLASSES[c].name)||c;
const nowS=()=>Math.floor(Date.now()/1000);
const ID_OK=/^[A-Za-z0-9]{8}$/;
function ago(t){const d=nowS()-t; if(d<3600)return "just now"; if(d<86400){const h=Math.round(d/3600);return h+(h===1?" hour ago":" hours ago")}
 const n=Math.round(d/86400); if(n<14)return n+(n===1?" day ago":" days ago"); if(n<60)return Math.round(n/7)+" weeks ago"; return Math.round(n/30)+" months ago"}
const dateOf=t=>new Date(t*1000).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});

/* ---- API: live server, or the sample world in this browser ---- */
let MODE=null;
async function apiMode(){ if(MODE)return MODE;
 try{const ac=new AbortController(), t=setTimeout(()=>ac.abort(),5000);
  const r=await fetch("/api/builds/counts",{signal:ac.signal,cache:"no-store"}); clearTimeout(t);
  const isJ=/json/.test(r.headers.get("content-type")||"");
  if(r.ok&&isJ){const j=await r.json(); if(j&&j.counts)return MODE="live"}
  if(r.status===503&&isJ){document.body.classList.add("bl-off"); return MODE="off"}}catch(e){}
 if(PROD)return "error";
 document.body.classList.add("bl-sample"); return MODE="sample"}
async function api(method,path,body){
 const m=await apiMode(); if(m==="off"||m==="error"){const a=$("acct"); if(a.classList.contains("wait")){a.classList.remove("wait"); a.hidden=true}}
 if(m==="sample")return sampleApi(method,path,body);
 if(m==="off")return {ok:false,status:503,j:{error:"Community builds aren't switched on yet."}};
 if(m==="error")return {ok:false,status:0,j:{error:"Couldn't reach the site's server. Check your connection and try again."}};
 try{const ac=new AbortController(), t=setTimeout(()=>ac.abort(),8000);
  const r=await fetch(path,{method,headers:{"content-type":"application/json"},body:body?JSON.stringify(body):undefined,signal:ac.signal,cache:"no-store",credentials:"same-origin"});
  clearTimeout(t); let j={}; try{j=await r.json()}catch(e){} return {ok:r.ok,status:r.status,j}}
 catch(e){return {ok:false,status:0,j:{error:"Couldn't reach the server. Check your connection and try again."}}}}

/* ---- the sample world: same answers as the real server, kept in localStorage ---- */
const SEED_USERS=[["Kasrkin Kev","custom"],["Gloria","custom"],["Quiet One","anon"],["Hive Ganger","discord"]].map(([n,m],i)=>({uid:"seedUsr"+(i+1),discord_id:"9000"+i,name:n,name_mode:m,discord_name:n+" (Discord)",avatar:"",show_avatar:0,role:"user",banned:0,ban_reason:"",created:nowS()-90*86400}));
/* Jordan's own live build, copied in so it can be reviewed and commented on in the staging copy */
SEED_USERS.push({uid:"seedNik",discord_id:"90009",name:"Nik",name_mode:"discord",discord_name:"Nik",avatar:"",show_avatar:0,role:"user",banned:0,ban_reason:"",created:nowS()-86400});
function sampleDb(){let db=LS.get(SAMPLE,null);
 if(!db){const t=nowS(); db={users:SEED_USERS,builds:SAMPLE_SEED.map((x,i)=>({id:x.id,owner:x.owner||SEED_USERS[i%4].uid,c:x.c,b:x.b,t:x.t,d:x.d,g:x.g,w:x.w,vis:"public",created:t-x.age,updated:t-x.age,opens:x.opens,up:x.up,down:x.down,hidden:0,delete_at:null})),votes:{},reports:[],log:[],seq:1}; LS.set(SAMPLE,db)}
 /* a sample world made before a seed player or seed build was added gets them too */
 {let add=false; const t=nowS();
  for(const u of SEED_USERS)if(!db.users.some(x=>x.uid===u.uid)){db.users.push(u);add=true}
  for(const x of SAMPLE_SEED)if(x.owner&&!db.builds.some(y=>y.id===x.id)){db.builds.push({id:x.id,owner:x.owner,c:x.c,b:x.b,t:x.t,d:x.d,g:x.g,w:x.w,vis:"public",created:t-x.age,updated:t-x.age,opens:x.opens,up:x.up,down:x.down,hidden:0,delete_at:null});add=true}
  if(add)LS.set(SAMPLE,db)}
 return db}
const authorOf=u=>!u||u.name_mode==="anon"?{uid:null,name:null,avatar:false}:{uid:u.uid,name:u.name_mode==="discord"&&u.discord_name?u.discord_name:u.name,avatar:!!(u.show_avatar&&u.avatar)};
const selfOf=u=>({uid:u.uid,name:u.name,name_mode:u.name_mode,discord_name:u.discord_name,discord_id:u.discord_id,has_avatar:!!u.avatar,show_avatar:!!u.show_avatar,role:u.role,banned:!!u.banned,ban_reason:u.ban_reason,name_locked:!!u.name_locked,discord_name_ok:true,created:u.created,public:authorOf(u)});
const NAME_RE=/^[A-Za-z0-9](?:[A-Za-z0-9 _.\-]{1,22})[A-Za-z0-9]$/, nameKey=n=>n.toLowerCase().replace(/[\s_.\-]+/g,"");
const RESERVED=["admin","administrator","moderator","mod","mods","owner","staff","official","anonymous","anon","discord","darktide","fatshark","system","support","deleted","nobody"];
function checkName(n){n=String(n||"").replace(/\s+/g," ").trim(); if(!NAME_RE.test(n))return {error:"Use 3 to 24 letters, numbers, spaces, dots, dashes or underscores, starting and ending with a letter or number."};
 const k=nameKey(n); if(k.length<3)return {error:"Use at least 3 letters or numbers."}; if(RESERVED.includes(k)||/admin|moderator|official/.test(k))return {error:"That name is reserved. Try another."}; return {name:n,key:k}}
async function sampleApi(method,path,body){
 await new Promise(r=>setTimeout(r,120));
 const db=sampleDb(), u=new URL(path,location.href), P=u.pathname.split("/").filter(Boolean).slice(1), q=u.searchParams;
 const ok=(j,s=200)=>({ok:s<400,status:s,j}), save=()=>LS.set(SAMPLE,db), t=nowS();
 const me=db.users.find(x=>x.uid===LS.get(SESS,null))||null, userOf=id=>db.users.find(x=>x.uid===id);
 const isMod=me&&(me.role==="mod"||me.role==="owner"), isOwner=me&&me.role==="owner";
 const pub=b=>({id:b.id,c:b.c,t:b.t,d:b.d,g:b.g,w:b.w||"",vis:b.vis,created:b.created,updated:b.updated,checked:b.checked||null,opens:b.opens,up:b.up,down:b.down,author:authorOf(userOf(b.owner)),...(b.pic?{img:{s:b.pic.s,l:b.pic.l}}:{})});
 const picBlocked=u=>!!(u&&(db.picBlocks||{})[u.discord_id]), picsLeft=u=>Math.max(0,20-(db.picUploads||[]).filter(x=>x.who===u.discord_id&&x.at>t-86400).length);
 const listed=b=>b.vis==="public"&&!b.hidden, log=(a,target,label,reason)=>{db.log.unshift({id:db.seq++,at:t,actor:me.uid,actor_name:me.name,action:a,target,label,reason:reason||""})};
 const closeRep=(kind,target)=>db.reports.forEach(r=>{if(r.kind===kind&&r.target===target&&r.status==="open"){r.status="done"}});
 db.builds=db.builds.filter(b=>!(b.delete_at&&b.delete_at<=t));
 const [a0,a1,a2]=P;
 let inside=null; if(body&&body.b){try{inside=await unpack(body.b)}catch(e){return ok({error:"That isn't a build."},400)}}
 if(a0==="auth"&&a1==="fake"){let x=db.users.find(y=>y.discord_id==="fake-"+body.role);
  if(!x){const n=checkName(body.name);let name=n.error?"Reject "+(1000+Math.floor(Math.random()*9000)):n.name; if(db.users.some(y=>nameKey(y.name)===nameKey(name)))name+=" "+Math.floor(Math.random()*90+10);
   const ban=(db.bans||{})["fake-"+body.role];
   x={uid:rid(),discord_id:"fake-"+body.role,name,name_mode:"custom",discord_name:(body.name||"Player")+" (Discord)",avatar:"fake",show_avatar:0,role:body.role,banned:ban?1:0,ban_reason:ban||"",name_locked:ban?1:0,created:t}; db.users.push(x)}
  LS.set(SESS,x.uid); save(); return ok({user:selfOf(x)})}
 if(a0==="auth"&&a1==="logout"){LS.del(SESS); return ok({ok:true})}
 if(a0==="me"&&!a1){if(method==="GET")return ok({user:me&&selfOf(me),login:true,pics:me?{blocked:picBlocked(me),left:picsLeft(me),daily:20}:null}); if(!me)return ok({error:"You're not logged in."},401);
  if(method==="DELETE"){db.builds=db.builds.filter(b=>b.owner!==me.uid); db.users=db.users.filter(x=>x!==me); LS.del(SESS); save(); return ok({ok:true})}
  if(me.name_locked&&((body.name!==undefined&&body.name!==me.name)||(body.name_mode&&body.name_mode!==me.name_mode)))return ok({error:"A moderator has locked your name, so it can't be changed right now.",field:"name"},403);
  if(body.name!==undefined&&body.name!==me.name){const n=checkName(body.name); if(n.error)return ok({error:n.error,field:"name"},400);
   if(db.users.some(y=>y!==me&&nameKey(y.name)===n.key))return ok({error:"That name is taken. Try another.",field:"name"},409); me.name=n.name}
  if(body.name_mode)me.name_mode=body.name_mode; if(body.show_avatar!==undefined)me.show_avatar=body.show_avatar?1:0; save(); return ok({user:selfOf(me)})}
 if(a0==="me"&&a1==="builds"){if(!me)return ok({error:"You're not logged in.",login:true},401); return ok({builds:db.builds.filter(b=>b.owner===me.uid).sort((a,b)=>b.updated-a.updated).map(b=>({...pub(b),hidden:!!b.hidden,delete_at:b.delete_at}))})}
 if(a0==="names"){const n=checkName(q.get("n")); if(n.error)return ok({ok:false,free:false,error:n.error}); const free=!db.users.some(y=>y!==me&&nameKey(y.name)===n.key); return ok({ok:true,free,error:free?undefined:"That name is taken. Try another."})}
 if(a0==="users"){const x=userOf(a1); if(!x||x.name_mode==="anon")return ok({error:"That player isn't here."},404); return ok({user:authorOf(x),joined:x.created,builds:db.builds.filter(b=>b.owner===x.uid&&listed(b)).map(pub)})}
 if(a0==="reports"){const ex=body.kind==="build"?db.builds.find(b=>b.id===body.target&&b.vis==="public"):db.users.find(x=>x.uid===body.target&&x.name_mode!=="anon"); if(!ex)return ok({error:"That isn't available any more."},404);
  if(db.reports.some(r=>r.target===body.target&&r.status==="open"&&r.mine))return ok({ok:true,already:true});
  db.reports.unshift({id:db.seq++,kind:body.kind,target:body.target,reason:body.reason,note:(body.note||"").slice(0,300),at:t,status:"open",mine:1}); save(); return ok({ok:true},201)}
 if(a0==="mod"){if(!me)return ok({error:"Log in first.",login:true},401); const own=["users","log"].includes(a1);
  if(own?!isOwner:(!isMod||me.banned))return ok({error:"Only "+(own?"the site owner":"moderators")+" can do that."},403);
  if(a1==="pictures"){const x=body.build?userOf((db.builds.find(y=>y.id===body.build&&y.vis==="public")||{}).owner):isOwner&&body.uid?userOf(body.uid):undefined;
   if(x===undefined)return ok({error:"Bad request."},400); if(!x)return ok({error:"That account doesn't exist any more."},404); if(x.role==="owner")return ok({error:"That's the site owner's account."},403);
   if(!isOwner&&x.role==="mod")return ok({error:"Only the site owner can do that to a moderator."},403);
   db.picBlocks=db.picBlocks||{}; if(body.action==="block")db.picBlocks[x.discord_id]={reason:body.reason||"",at:t}; else delete db.picBlocks[x.discord_id];
   log(body.action+"-pictures",x.uid,x.name,body.reason); save(); return ok({ok:true})}
  if(a1==="overview"){const shown=x=>x?(authorOf(x).name||"Anonymous"):null; const reps=db.reports.filter(r=>r.status==="open"&&(r.kind==="build"||isOwner)).map(r=>{const b=r.kind==="build"&&db.builds.find(x=>x.id===r.target), o=b&&userOf(b.owner), x=r.kind==="user"&&userOf(r.target);
    return {id:r.id,kind:r.kind,target:r.target,reason:r.reason,note:r.note,at:r.at,b_title:b?b.t:null,b_cls:b?b.c:null,b_hidden:b?b.hidden:null,b_pic:!!(b&&b.pic),b_owner_blocked:picBlocked(o),b_owner:isOwner&&o?o.uid:null,b_owner_name:shown(o),b_owner_site:isOwner&&o?o.name:null,u_name:shown(x),u_site:isOwner&&x?x.name:null,u_banned:x?x.banned:null}});
   return ok({role:me.role,pics:true,reports:reps,hidden:db.builds.filter(b=>b.hidden&&b.vis==="public").map(b=>({id:b.id,cls:b.c,t:b.t,delete_at:b.delete_at,updated:b.updated,owner:isOwner?b.owner:null,owner_name:shown(userOf(b.owner)),owner_site:isOwner?(userOf(b.owner)||{}).name:null}))})}
  if(a1==="reports"){const r=db.reports.find(x=>x.id===+a2&&x.status==="open"); if(!r)return ok({error:"That report is already closed."},404); r.status="done"; log("close-report",r.target,r.kind+" · "+r.reason,body&&body.reason); save(); return ok({ok:true})}
  if(a1==="builds"){const b=db.builds.find(x=>x.id===a2&&x.vis==="public"); if(!b)return ok({error:"That build isn't available any more."},404); const act=body.action, o=userOf(b.owner);
   if((act==="restore"||act==="cancel")&&!isOwner)return ok({error:"Only the site owner can do that."},403);
   if(!isOwner&&o&&o.role==="owner")return ok({error:"Moderators can't act on the site owner's builds."},403);
   let la=act, res={};
   if(act==="hide"){b.hidden=1; closeRep("build",b.id)} else if(act==="delete"&&isOwner){db.builds=db.builds.filter(x=>x!==b); closeRep("build",b.id); res.deleted=true}
   else if(act==="delete"){b.hidden=1; b.delete_at=t+7*86400; closeRep("build",b.id); la="delete-pending"; res.delete_at=b.delete_at}
   else if(act==="restore"){b.hidden=0; b.delete_at=null} else if(act==="cancel"){b.delete_at=null; la="cancel-delete"}
   log(la+"-build",b.id,b.t,body.reason); save(); return ok({ok:true,...res})}
  if(a1==="users"&&!a2){const s=(q.get("q")||"").toLowerCase(); const l=db.users.filter(x=>!s||x.name.toLowerCase().includes(s)||x.discord_name.toLowerCase().includes(s));
   return ok({users:l.map(x=>({uid:x.uid,name:x.name,name_mode:x.name_mode,discord_name:x.discord_name,role:x.role,banned:x.banned,ban_reason:x.ban_reason,name_locked:x.name_locked,created:x.created,seen:x.created,builds:db.builds.filter(b=>b.owner===x.uid).length,public_builds:db.builds.filter(b=>b.owner===x.uid&&listed(b)).length,pic_blocked:picBlocked(x)?1:null}))})}
  if(a1==="users"){const x=userOf(a2), act=body.action; if(!x)return ok({error:"That account doesn't exist any more."},404); if(x.role==="owner")return ok({error:"That's the site owner's account."},403);
   let label=x.name;
   if(act==="ban"){x.banned=1; x.ban_reason=body.reason||""; x.name_locked=1; x.role="user"; db.bans=db.bans||{}; db.bans[x.discord_id]=x.ban_reason; closeRep("user",x.uid); if(body.hideBuilds)db.builds.forEach(b=>{if(b.owner===x.uid&&b.vis==="public")b.hidden=1})}
   else if(act==="unban"){x.banned=0; x.ban_reason=""; x.name_locked=0; if(db.bans)delete db.bans[x.discord_id]} else if(act==="unlock-name")x.name_locked=0; else if(act==="reset-name"){x.name_locked=1; const n="Reject "+(1000+Math.floor(Math.random()*9000)); label=x.name+" → "+n; x.name=n; if(x.name_mode==="discord")x.name_mode="custom"; closeRep("user",x.uid)}
   else if(act==="avatar-off")x.show_avatar=0; else if(act==="make-mod")x.role="mod"; else if(act==="remove-mod")x.role="user";
   else if(act==="hide-builds")db.builds.forEach(b=>{if(b.owner===x.uid&&b.vis==="public")b.hidden=1});
   else if(act==="delete"){db.builds=db.builds.filter(b=>b.owner!==x.uid); db.users=db.users.filter(y=>y!==x); closeRep("user",x.uid)}
   log(act+(act==="ban"&&body.hideBuilds?"+hide":""),x.uid,label,body.reason); save(); return ok({ok:true})}
  if(a1==="log"){const before=+q.get("before")||1e15, l=db.log.filter(e=>e.id<before); return ok({entries:l.slice(0,100),more:l.length>100})}}
 if(a0==="builds"&&a1==="counts"){const c={}; db.builds.filter(listed).forEach(b=>c[b.c]=(c[b.c]||0)+1); return ok({counts:c})}
 if(a0==="builds"&&!a1&&method==="GET"){const c=q.get("c"), tag=q.get("tag"), text=(q.get("q")||"").toLowerCase(), off=+q.get("offset")||0;
  let l=db.builds.filter(b=>listed(b)&&(!c||b.c===c)&&(!tag||b.g.includes(tag))&&(!text||(b.t+" "+b.d).toLowerCase().includes(text)));
  const sc={top:b=>b.up-b.down, new:b=>b.created, trending:b=>(b.up-b.down+1)/((t-b.created)/3600+2)}[q.get("sort")]||(b=>b.up-b.down);
  l.sort((a,b)=>sc(b)-sc(a)||b.created-a.created); return ok({builds:l.slice(off,off+20).map(pub),more:l.length>off+20})}
 if(a0==="builds"&&!a1&&method==="POST"){if(!me)return ok({error:"Log in with Discord to save builds.",login:true},401); if(me.banned)return ok({error:"Your account can't save builds."+(me.ban_reason?" Reason: "+me.ban_reason:""),banned:true},403);
  if(!inside||inside.c!==body.c)return ok({error:"That build is for a different class."},400); if(String(body.t||"").trim().length<3)return ok({error:"Give the build a title to save it."},400);
  const id=rid(); db.builds.push({id,owner:me.uid,c:body.c,b:body.b,t:body.t.trim().slice(0,60),d:(body.d||"").slice(0,140),g:body.g||[],w:inside.s.family||"",vis:body.vis==="private"?"private":"public",created:t,updated:t,opens:0,up:0,down:0,hidden:0,delete_at:null}); save(); return ok({id,vis:body.vis==="private"?"private":"public"},201)}
 const b=a0==="builds"&&db.builds.find(x=>x.id===a1); if(!b)return ok({error:"That build isn't available any more."},404);
 if(a2==="vote"){if(!listed(b))return ok({error:"That build isn't listed any more."},404); const v=body.v, k=body.voter, old=db.votes[b.id+"|"+k]||0;
  if(old!==v){b.up+=(v===1)-(old===1); b.down+=(v===-1)-(old===-1); if(v)db.votes[b.id+"|"+k]=v; else delete db.votes[b.id+"|"+k]; save()} return ok({up:b.up,down:b.down,mine:v})}
 const mineB=me&&b.owner===me.uid;
 if(a2==="picture"){if(!me)return ok({error:"Log in with Discord to save builds.",login:true},401);
  if(method==="DELETE"){const mod=!mineB&&isMod&&!me.banned&&b.vis==="public"; if(!mineB&&!mod)return ok({error:"That isn't one of your builds."},403);
   if(mod&&!isOwner&&(userOf(b.owner)||{}).role==="owner")return ok({error:"Moderators can't act on the site owner's builds."},403);
   if(!b.pic)return ok({ok:true}); delete b.pic; if(mod){db.reports.forEach(r=>{if(r.kind==="build"&&r.target===b.id&&r.reason==="picture"&&r.status==="open")r.status="done"}); log("remove-picture",b.id,b.t,body&&body.reason)} save(); return ok({ok:true})}
  if(!mineB)return ok({error:"That isn't one of your builds."},403); if(me.banned)return ok({error:"Your account can't save builds.",banned:true},403);
  if(b.hidden)return ok({error:"A moderator has hidden this build, so it can't be changed."},410);
  if(picBlocked(me))return ok({error:"A moderator has stopped your account from adding pictures.",blocked:true},403);
  if(!picsLeft(me))return ok({error:"You've added 20 pictures today. Try again tomorrow.",left:0},429);
  const fl=body&&body.get&&body.get("l"), fs=body&&body.get&&body.get("s"); if(!fl||!fs)return ok({error:"Bad request."},400);
  if(fl.size+fs.size>1048576)return ok({error:"That picture is too large (1 MB at most)."},413);
  const dims=async f=>{try{const im=await createImageBitmap(f); const d=[im.width,im.height]; im.close&&im.close(); return d}catch(e){return null}};
  const [dl,ds]=await Promise.all([dims(fl),dims(fs)]); const head=new Uint8Array(await fl.slice(0,3).arrayBuffer());
  if(!dl||!ds||head[0]!==0xff||head[1]!==0xd8)return ok({error:"That isn't a JPEG picture."},400);
  if(dl[0]!==1280||dl[1]!==720||ds[0]!==320||ds[1]!==180)return ok({error:"The picture must be 1280×720 and 320×180."},400);
  const url=f=>new Promise(res=>{const r=new FileReader(); r.onload=()=>res(r.result); r.readAsDataURL(f)});
  const old=b.pic; b.pic={l:await url(fl),s:await url(fs)}; db.picUploads=(db.picUploads||[]).filter(x=>x.at>t-86400); db.picUploads.push({who:me.discord_id,at:t});
  try{localStorage.setItem(SAMPLE,JSON.stringify(db))}catch(e){if(old)b.pic=old; else delete b.pic; db.picUploads.pop(); return ok({error:"This preview copy keeps pictures in your browser, and its storage is full. Remove a picture from another sample build and try again."},507)}
  return ok({ok:true,img:{s:b.pic.s,l:b.pic.l},left:picsLeft(me)})}
 if(method==="GET"){if(!listed(b)&&!mineB&&!(b.hidden&&b.vis==="public"&&isMod))return ok({error:b.vis==="private"?"That build is private.":"That build isn't available any more."},404); if(listed(b)){b.opens++; save()} return ok({...pub(b),b:b.b,hidden:!!b.hidden,delete_at:b.delete_at})}
 if(!me)return ok({error:"Log in with Discord to save builds.",login:true},401); if(!mineB)return ok({error:"That isn't one of your builds."},403);
 if(method==="DELETE"){db.builds=db.builds.filter(x=>x!==b); save(); return ok({ok:true})}
 if(me.banned)return ok({error:"Your account can't save builds.",banned:true},403); if(b.hidden)return ok({error:"A moderator has hidden this build, so it can't be changed."},410);
 if(body.b===undefined&&(body.checked===true||body.checked===false)){b.checked=body.checked?t:null; save(); return ok({ok:true,checked:b.checked})}
 if(body.b===undefined){if(body.vis!=="private"&&body.vis!=="public")return ok({error:"Bad request."},400); if(b.vis==="private"&&body.vis==="public")b.created=t; b.vis=body.vis; save(); return ok({ok:true,vis:b.vis})}
 if(!inside||inside.c!==b.c)return ok({error:"That build is for a different class."},400);
 Object.assign(b,{b:body.b,t:body.t.trim().slice(0,60),d:(body.d||"").slice(0,140),g:body.g||[],w:inside.s.family||"",vis:body.vis||b.vis,updated:t,checked:null}); save(); return ok({ok:true})}

async function unpack(p){const body=b64d(p.slice(1)), json=new TextDecoder().decode(p[0]==="z"?await zipU(body,false):body);
 const {c,s}=JSON.parse(json); if(!CLASSES[c]||!s||s.v!==1)throw 0; return {c,s}}

/* ---- messages ---- */
function toast(html,ms){const t=$("blToast"); t.innerHTML=html; t.hidden=!html; clearTimeout(toast.t); if(ms)toast.t=setTimeout(()=>{t.hidden=true},ms)}
function note(t){toast(esc(t),6000)}
const restoreKey=c=>CLASSES[c].key+"-prev";
function backupBuild(c){const key=CLASSES[c].key; try{const cur=localStorage.getItem(key); if(!cur)return false;
 localStorage.setItem(key+"-prev",cur); LS.set(key+"-prevEdit",LS.get(EDITING,{})[c]||null); return true}catch(e){return false}}
function restoreBuild(c){const key=CLASSES[c].key; try{const p=localStorage.getItem(key+"-prev"); if(!p)return false;
 const cur=localStorage.getItem(key), curEd=LS.get(EDITING,{})[c]||null, pe=LS.get(key+"-prevEdit",null);
 localStorage.setItem(key,p); if(cur){localStorage.setItem(key+"-prev",cur); LS.set(key+"-prevEdit",curEd)} else {localStorage.removeItem(key+"-prev"); localStorage.removeItem(key+"-prevEdit")}
 const ed=LS.get(EDITING,{}); if(pe)ed[c]=pe; else delete ed[c]; LS.set(EDITING,ed); return true}catch(e){return false}}
function undoToast(c,msg){toast(`${esc(msg)} <button type="button" class="btn sm" id="blUndo">Undo</button>`,15000);
 const u=$("blUndo"); if(u)u.onclick=()=>{if(restoreBuild(c)){useClass(c); showTab("talents"); toast("Your previous build is back.",3000)}}}
const listUrl=id=>location.origin+location.pathname+"?l="+id;

/* ---- who's logged in ---- */
const ME={ready:false,user:null,login:false,builds:null,pics:null};
const myBuild=id=>(ME.builds||[]).find(b=>b.id===id);
async function loadMe(){const r=await api("GET","/api/me"); ME.ready=true; ME.user=r.ok?r.j.user:null; ME.login=r.ok&&!!r.j.login; ME.pics=r.ok&&r.j.pics||null; if(!ME.user)ME.builds=[]; paintAcct(); return ME}
async function loadMyBuilds(){if(!ME.user){ME.builds=[]; return ME.builds} const r=await api("GET","/api/me/builds"); if(r.status===401){ME.user=null; paintAcct()} ME.builds=r.ok?r.j.builds:(ME.builds||[]); return ME.builds}
const DISCORD_SVG=`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M19.5 5.3A16.6 16.6 0 0 0 15.4 4l-.5 1a15.4 15.4 0 0 0-5.8 0L8.6 4a16.6 16.6 0 0 0-4.1 1.3C1.9 9.2 1.2 13 1.5 16.8a16.8 16.8 0 0 0 5.1 2.6l1.1-1.8a10.8 10.8 0 0 1-1.7-.8l.4-.3a11.9 11.9 0 0 0 11.2 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.8a16.7 16.7 0 0 0 5.1-2.6c.4-4.4-.7-8.2-3-11.5ZM8.7 14.5c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z"/></svg>`;
function avatarHtml(a,size){if(!a||!a.uid||!a.avatar)return "";
 if(MODE==="sample")return `<span class="av av-i" aria-hidden="true">${esc((a.name||"?")[0].toUpperCase())}</span>`;
 return `<img class="av" src="/api/avatar/${a.uid}" alt="" width="${size||20}" height="${size||20}" loading="lazy" decoding="async">`}
const authorName=(a,c)=>!a||!a.uid?`Anonymous ${cname(c)}`:a.name;
function authorHtml(a,c){if(!a)return ""; if(!a.uid)return `<span class="by">by Anonymous ${esc(cname(c))}</span>`;
 return `<span class="by">by <a href="?u=${a.uid}" data-user="${a.uid}">${avatarHtml(a)}${esc(a.name)}</a></span>`}
const selfLabel=u=>u.name_mode==="anon"?"Anonymous":u.name_mode==="discord"&&u.discord_name?u.discord_name:u.name;
function paintAcct(){const u=ME.user; $("acct").classList.remove("wait");
 $("loginBtn").hidden=!!u||!ME.login; $("acctBtn").hidden=!u; $("acct").hidden=!u&&!ME.login;
/* the chip shows the name the player chose to go by (custom, Discord or anonymous), the same rule as authorOf */
 if(u){const nm=selfLabel(u); $("acctName").textContent=nm; $("acctAv").innerHTML=u.show_avatar&&u.has_avatar&&u.name_mode!=="anon"?avatarHtml({uid:u.uid,name:nm,avatar:true},24):`<span class="av av-i" aria-hidden="true">${esc(nm[0].toUpperCase())}</span>`;
  $("modBtn").hidden=!(u.role==="mod"||u.role==="owner")}
 menu(false)}
/* the top bar clips overflow, so the menu is placed against the window, under the button */
/* iPhone Safari clipped the menu to the top bar (it showed only as a thin line under the button), so the menu lives at the top level of the page */
document.body.appendChild($("acctMenu"));
const inAcct=el=>!!(el&&(el.closest("#acct")||el.closest("#acctMenu")));
function menu(open){const m=$("acctMenu"); m.hidden=!open; $("acctBtn").setAttribute("aria-expanded",open);
 if(open){const r=$("acctBtn").getBoundingClientRect(), w=Math.max(210,r.width); m.style.top=Math.round(r.bottom+6)+"px";
  m.style.left=Math.round(Math.max(8,Math.min(r.right-w,innerWidth-w-8)))+"px"; m.style.minWidth=w+"px"}}
/* phones and tablets fire small scrolls and resizes as the address bar slides on a tap, which used to shut the menu the instant it opened:
   close only on a real scroll (over 24 px from where it opened) or a change of width (rotation, window resize) */
let menuAt={y:0,w:0};
addEventListener("scroll",()=>{if(!$("acctMenu").hidden&&Math.abs(scrollY-menuAt.y)>24)menu(false)},{passive:true});
addEventListener("resize",()=>{if(!$("acctMenu").hidden&&innerWidth!==menuAt.w)menu(false)});
$("acctBtn").onclick=e=>{e.stopPropagation(); const open=$("acctMenu").hidden; menuAt={y:scrollY,w:innerWidth}; menu(open);
 /* move focus into the menu only when it was opened from the keyboard (a tap or click has e.detail of 1 or more) */
 if(open&&e.detail===0)$("acctMenu").querySelector("button:not([hidden])").focus({preventScroll:true})};
document.addEventListener("click",e=>{if(!$("acctMenu").hidden&&!inAcct(e.target))menu(false)});
const acctKeys=e=>{const m=$("acctMenu"); if(m.hidden)return;
 if(e.key==="Escape"){menu(false); $("acctBtn").focus(); return}
 const items=[...m.querySelectorAll("button:not([hidden])")], i=items.indexOf(document.activeElement);
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault(); items[(i+(e.key==="ArrowDown"?1:-1)+items.length)%items.length].focus()}
 else if(e.key==="Home"){e.preventDefault(); items[0].focus()} else if(e.key==="End"){e.preventDefault(); items[items.length-1].focus()}};
$("acct").addEventListener("keydown",acctKeys); $("acctMenu").addEventListener("keydown",acctKeys);
const acctOut=e=>{if(!$("acctMenu").hidden&&!inAcct(e.relatedTarget))menu(false)};
$("acct").addEventListener("focusout",acctOut); $("acctMenu").addEventListener("focusout",acctOut);
async function logIn(back){
 if(cls&&!$("app").hidden&&!document.body.classList.contains("viewing"))save();
 const m=await apiMode();
 if(m==="sample"){openFake(back); return}
 location.href="/api/auth/login?back="+encodeURIComponent(back||location.pathname+location.search)}
$("loginBtn").onclick=()=>logIn();
async function logOut(everywhere){await api("POST","/api/auth/logout",everywhere?{everywhere:true}:{}); ME.user=null; ME.builds=[]; paintAcct(); showFront(); setUrl("",false); toast(everywhere?"Logged out on every device.":"Logged out.",4000)}
$("logoutBtn").onclick=()=>logOut(false);

/* pretend login, preview copy only */
let FAKE_BACK=null;
function openFake(back){FAKE_BACK=back||null; $("fkErr").hidden=true; $("fakeDlg").hidden=false; $("fkName").focus()}
function closeFake(){$("fakeDlg").hidden=true}
$("fkClose").onclick=closeFake;
$("fakeDlg").addEventListener("keydown",e=>{if(e.key==="Escape")closeFake()});
$("fkGo").onclick=async()=>{const r=await api("POST","/api/auth/fake",{name:$("fkName").value.trim()||"Preview Player",role:$("fkRole").value});
 if(!r.ok){$("fkErr").textContent=r.j.error||"Couldn't log in."; $("fkErr").hidden=false; return}
 closeFake(); await loadMe(); await loadMyBuilds(); toast(`Logged in as ${esc(selfLabel(ME.user))}.`,4000);
 if(FAKE_BACK){const u=new URL(FAKE_BACK,location.href); history.replaceState(null,"",u.pathname+u.search); route()} else refreshPage()};

/* ---- page switching ---- */
const SUBS=["clsPage","myPage","profilePage","userPage","modPage"];
const navCur=id=>document.querySelectorAll(".tb-nav .tb-link").forEach(b=>{if(b.id===id)b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current")});
const pages=()=>{NAV++; SUBS.forEach(id=>$(id).hidden=true); $("cpBackRow").hidden=true; document.body.classList.remove("cpage","mypage","allcls"); navCur(""); document.title=BASE_TITLE; menu(false)};
{const _uc=useClass; useClass=function(){pages(); const viewing=document.body.classList.contains("viewing");
 if(!viewing&&/[?&](class|builds|mine|l|u|mod|profile|resume)\b/.test(location.search))setUrl("",false); return _uc.apply(this,arguments)}}
{const _sf=showFront; showFront=function(){pages(); const r=_sf.apply(this,arguments); bindCards(); drawCounts(); return r}}
function focusTo(el){try{el.focus({preventScroll:true})}catch(e){}}
function leaveCurrent(){if(document.body.classList.contains("viewing"))leaveView(); else if(cls&&!$("app").hidden)save()}
function showSub(id,q,push,title,focusEl){leaveCurrent(); pages();
 $("app").hidden=true; $("front").hidden=true; $("hero").hidden=true; $("clsLine").hidden=true;
 document.body.classList.add("mypage"); document.body.dataset.cls="front"; $(id).hidden=false;
 setUrl(q,push); document.title=`${title} · ${BASE_TITLE}`; focusTo(focusEl); window.scrollTo(0,0); return NAV}
function refreshPage(){const q=new URLSearchParams(location.search);
 if(!$("myPage").hidden)showMyPage(false); else if(!$("profilePage").hidden)showProfile(false); else if(!$("modPage").hidden)showMod(false);
 else if(!$("clsPage").hidden)showClassPage(BL.c||"",false); else if(!$("userPage").hidden&&q.get("u"))showUser(q.get("u"),false)}
function bindCards(){$("classGrid").querySelectorAll("button[data-c]").forEach(b=>b.onclick=()=>{showClassPage(b.dataset.c,true);window.scrollTo(0,0)})}
async function drawCounts(){const r=await api("GET","/api/builds/counts"); if(!r.ok)return;
 $("classGrid").querySelectorAll("button[data-c]").forEach(b=>{const n=r.j.counts[b.dataset.c]||0; let el=b.querySelector(".cc-count");
  if(!el){el=document.createElement("span"); el.className="cc-count"; b.appendChild(el)} el.textContent=n?`${n} community build${n===1?"":"s"}`:"No community builds yet"})}
function setUrl(q,push){try{const u=location.pathname+(q?"?"+q:""); if(push&&location.search!=="?"+q)history.pushState({dbp:q},"",u); else history.replaceState(history.state,"",u+(q||!location.hash?"":location.hash))}catch(e){}}

/* ---- class page ---- */
const BL={c:null,sort:"top",tag:"",q:"",fc:"",offset:0,seq:0};
function savedFor(c){try{const x=JSON.parse(localStorage.getItem(CLASSES[c].key)); return x&&x.v===1&&Array.isArray(x.picked)?x:null}catch(e){return null}}
function showClassPage(c,push){
 c=c||""; if(c&&!CLASSES[c])return;   /* no class: the Builds page, every class in one list */
 /* leaving a shared or community build never saves it over the visitor's own (leaveView hides the editor) */
 leaveCurrent(); pages(); $("app").hidden=true; $("front").hidden=true; $("clsLine").hidden=true;
 document.body.classList.add("cpage"); document.body.classList.toggle("allcls",!c); document.body.dataset.cls=c||"front";
 /* the header's art slice comes from the banner's small copy; the banner itself is no longer shown here */
 if(c){const prev=cls; cls=CLASSES[c]; try{drawHero()}finally{cls=prev}} $("hero").hidden=true; $("clsPage").hidden=false;
 paintContinue(c);
 let hasPrev=false; try{hasPrev=!!c&&!!localStorage.getItem(restoreKey(c))}catch(e){} $("cpRestore").hidden=!hasPrev;
 $("cpTitle").innerHTML=c?`${esc(CLASSES[c].full||cname(c))} <span class="sr-only">builds</span>`:"Builds";
 $("cpSub").textContent=c?(CLASSES[c].blurb||""):"Every build listed on the site, from every class.";
 $("cpListH").textContent=c?"Community builds":"All builds";
 {const nb=$("cpNew"); if(c){const a=document.querySelector("#cpHead .pgh-act"); if(nb.parentNode!==a)a.prepend(nb)} else if(nb.parentNode!==$("cpTools"))$("cpTools").append(nb)}
 document.title=`${c?cname(c)+" builds":"Builds"} · ${BASE_TITLE}`; focusTo($("cpTitle")); navCur(c?"":"tbBuilds");
 if(BL.c!==c){BL.c=c; BL.tag=""; BL.q=""; BL.fc=""; $("cpQ").value="";}
 /* All builds only: a class menu before the tags (the page stays All builds; the list asks the server for that class) */
 $("cpCls").hidden=!!c; if(!c)$("cpCls").innerHTML=`<option value="">All classes</option>`+Object.keys(CLASSES).map(k=>`<option value="${k}"${BL.fc===k?" selected":""}>${esc(cname(k))}</option>`).join("");
 $("cpTag").innerHTML=`<option value="">All tags</option>`+SHARE_TAGS.map(([k,nm])=>`<option value="${k}"${BL.tag===k?" selected":""}>${esc(nm)}</option>`).join("");
 $("cpSort").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.sort===BL.sort));
 setUrl(c?"class="+c:"builds",push); loadList(false)}
function paintContinue(c){const sv=c?savedFor(c):null, n=sv?sv.picked.length:0, ed=c&&LS.get(EDITING,{})[c], em=ed&&myBuild(ed);
 $("cpContinue").hidden=!sv; $("cpContMeta").textContent=sv?"Yours: "+[em?`“${em.t}”`:"",`${n} talent${n===1?"":"s"}`,sv.family||""].filter(Boolean).join(", "):""; $("cpContMeta").hidden=!sv;
 $("cpNew").textContent=sv?"Start a new build":"New build";
 $("cpActNote").textContent=sv?"Starting a new build keeps your current one, so you can bring it back.":""; $("cpActNote").hidden=!sv}
async function loadList(more){
 const c=BL.c, seq=++BL.seq; if(!more)BL.offset=0;
 if(!more){$("cpRows").innerHTML=`<li class="lst-skel"></li><li class="lst-skel"></li><li class="lst-skel"></li>`; $("cpEmpty").hidden=true; $("cpMore").hidden=true}
 const m=await apiMode();
 $("cpMode").hidden=m!=="sample";
 $("cpMode").textContent=m==="sample"?"Preview copy: these are sample builds saved in this browser, and logging in uses a pretend Discord account. Nothing here reaches the real site.":"";
 if(m==="off"){$("cpRows").innerHTML=""; $("cpCount").textContent=""; $("cpEmpty").innerHTML=`<b>Community builds are coming soon.</b><span>You can still make a build and share it with a link.</span>`; $("cpEmpty").hidden=false; return}
 const fc=c?"":BL.fc||"", q=new URLSearchParams({sort:BL.sort,offset:BL.offset}); if(c||fc)q.set("c",c||fc); if(BL.tag)q.set("tag",BL.tag); if(BL.q)q.set("q",BL.q);
 const r=await api("GET","/api/builds?"+q); if(seq!==BL.seq||BL.c!==c)return;
 if(!more)$("cpRows").innerHTML="";
 if(!r.ok){$("cpEmpty").innerHTML=`<b>Couldn't load builds.</b><span>${esc(r.j.error||"Try again in a moment.")}</span><button type="button" id="cpRetry">Try again</button>`; $("cpEmpty").hidden=false; $("cpRetry").onclick=()=>loadList(false); return}
 {const cur=$("cpCur").checked, shown=r.j.builds.filter(b=>!cur||!isOld(b));
  $("cpRows").insertAdjacentHTML("beforeend",shown.map(b=>rowHtml(b,c?null:{cls:true,by:true,cmp:false})).join("")); BL.curHidden=(more?BL.curHidden||0:0)+(r.j.builds.length-shown.length)}
 BL.offset+=r.j.builds.length; $("cpMore").hidden=!r.j.more;
 const curOn=$("cpCur").checked, filtered=BL.tag||BL.q||curOn||fc, none=!$("cpRows").children.length;
 {const n=$("cpRows").children.length; $("cpCount").textContent=none?"No builds":`${n}${r.j.more?"+":""} build${n===1&&!r.j.more?"":"s"}${filtered?" found":""}${curOn&&BL.curHidden?` · ${BL.curHidden} older hidden`:""}`}
 if(none){$("cpEmpty").innerHTML=filtered?`<b>No ${fc?esc(cname(fc))+" ":""}builds match.</b><span>Try another ${fc?"class, ":""}tag or search${curOn?`, or untick “${$("cpCur").nextElementSibling.textContent}”`:""}.</span><button type="button" id="cpClear">Clear filters</button>`:(ME.login?`<b>No ${c?esc(cname(c))+" ":""}builds listed yet.</b><span>Make one, then choose Share build and save it publicly to be the first.</span>`:`<b>No ${c?esc(cname(c))+" ":""}builds listed yet.</b><span>You can make a build and share it with a link.</span>`)+`<button type="button" id="cpFirst">Start a build</button>`;
  $("cpEmpty").hidden=false; const cl=$("cpClear"); if(cl)cl.onclick=()=>{BL.tag=""; BL.q=""; BL.fc=""; $("cpQ").value=""; $("cpTag").value=""; $("cpCls").value=""; $("cpCur").checked=false; loadList(false)}; const f=$("cpFirst"); if(f)f.onclick=()=>$("cpNew").click()}}
const ARW=d=>`<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="${d?"M4 7.5 10 13.5 16 7.5":"M4 12.5 10 6.5 16 12.5"}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function voteHtml(b){const v=LS.get(VOTES,{})[b.id]||0, t=esc(b.t), tip=`${b.up} up, ${b.down} down`;
 return `<button type="button" class="vup" data-vote="1" data-id="${b.id}" aria-pressed="${v===1}" aria-label="Upvote ${t}">${ARW(0)}</button><b class="vscore" title="${tip}" aria-label="Score ${b.up-b.down}: ${tip}">${b.up-b.down}</b><button type="button" class="vdn" data-vote="-1" data-id="${b.id}" aria-pressed="${v===-1}" aria-label="Downvote ${t}">${ARW(1)}</button>`}
/* one build in a list. o: {cls: name the class, by: name the author, cmp: offer Compare}; true = a profile page (class, no author, no Compare) */
/* a build's picture: its own when the server gives one (b.img {s,l}), else its class's 16:9 card (assets/cards/<class>-320|1280.jpg) */
const CARD_C=/^[a-z]{2,20}$/;
function picSrc(b,big){const im=b&&b.img; if(im&&typeof im==="object"){const u=big?im.l:im.s; if(typeof u==="string"&&(/^(\/|https:\/\/)/.test(u)||(MODE==="sample"&&/^data:image\/jpeg;base64,/.test(u))))return u}
 return `assets/cards/${CARD_C.test(b&&b.c||"")?b.c:"arbites"}-${big?1280:320}.jpg`}
/* the thumbnail (lazy) and its larger copy, shown on hover or keyboard focus; the larger one uses the same 320x180 file */
function picHtml(b){const s=esc(picSrc(b));
 return `<span class="br-pic"><img src="${s}" alt="" width="96" height="54" loading="lazy" decoding="async"><img class="br-big" src="${s}" alt="" width="320" height="180" loading="lazy" decoding="async" aria-hidden="true"></span>`}
function rowHtml(b,o){o=o===true?{cls:true,by:false,cmp:false}:Object.assign({cls:false,by:true,cmp:true},o||{});
 const when=b.updated>b.created+3600?"updated "+ago(b.updated):(recheckT(b)||isOld(b)?"saved ":"")+ago(Math.min(b.created,b.updated));
 return `<li class="brow${o.cmp?"":" no-cmp"}" data-id="${b.id}" data-c="${esc(b.c)}"><span class="vote br-vote" role="group" aria-label="Votes">${voteHtml(b)}</span>
  <a class="br-main" href="?l=${b.id}" data-open="${b.id}">${picHtml(b)}<span class="br-txt"><span class="br-top"><span class="br-t">${esc(b.t)}</span>${b.g.length?`<span class="br-tags">${b.g.map(k=>`<span class="tag">${esc(tagName(k))}</span>`).join("")}</span>`:""}</span>
   <span class="br-sub">${o.cls?`<b class="br-cls">${esc(cname(b.c))}</b>`:""}${b.w?`<span class="br-w">${esc(b.w)}</span>`:""}${b.d?`<span class="br-d">${esc(b.d)}</span>`:""}</span></span></a>
  <span class="br-meta">${o.by?authorHtml(b.author,b.c):""}<span class="br-when">${patchChip(b)} <span>${when} · ${b.opens} view${b.opens===1?"":"s"}</span></span></span>
  ${o.cmp?`<button type="button" class="br-cmp btn sm" data-cmp="${b.id}" data-t="${esc(b.t)}" aria-pressed="${(BL.cmp||[]).some(x=>x.id===b.id)}" aria-label="Compare ${esc(b.t)}">Compare</button>`:""}</li>`}
async function vote(id,v,box){
 const votes=LS.get(VOTES,{}), old=votes[id]||0, nv=old===v?0:v;
 const sc=box.querySelector(".vscore"), before=+sc.textContent;
 const paint=(x,score)=>{box.querySelectorAll("[data-vote]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.vote===x)); sc.textContent=score};
 paint(nv,before-old+nv);
 const r=await api("POST",`/api/builds/${id}/vote`,{voter:voter(),v:nv});
 if(!r.ok){if(r.j&&typeof r.j.up==="number")paint(r.j.mine||0,r.j.up-r.j.down); else paint(old,before); note(r.j.error||"Couldn't save your vote."); return}
 votes[id]=nv; if(!nv)delete votes[id]; LS.set(VOTES,votes); paint(nv,r.j.up-r.j.down)}
document.addEventListener("click",e=>{
 const vb=e.target.closest("[data-vote]"); if(vb){e.preventDefault(); vote(vb.dataset.id,+vb.dataset.vote,vb.closest(".vote")); return}
 const plain=!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.button===0;
 const us=e.target.closest("a[data-user]"); if(us&&plain){e.preventDefault(); showUser(us.dataset.user,true); return}
 const op=e.target.closest("a[data-open]"); if(op&&plain){e.preventDefault(); openListed(op.dataset.open,true)}});
$("cpSort").onclick=e=>{const b=e.target.closest("button[data-sort]"); if(!b)return; BL.sort=b.dataset.sort; $("cpSort").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); loadList(false)};
$("cpTag").onchange=()=>{BL.tag=$("cpTag").value; loadList(false)};
$("cpCls").onchange=()=>{BL.fc=$("cpCls").value; loadList(false)};   /* a new class starts the list from its first page */
$("cpCur").onchange=()=>loadList(false);
/* the box hides builds saved before the last balance patch (and not re-checked since), so it says exactly that */
try{const b=lastBal(); if(b)$("cpCur").nextElementSibling.textContent=`Hide builds not saved or re-checked since patch ${b.v}`}catch(e){}
{let t; $("cpQ").oninput=()=>{clearTimeout(t); t=setTimeout(()=>{BL.q=$("cpQ").value.trim(); loadList(false)},250)}}
$("cpMore").onclick=()=>loadList(true);
$("cpBack").onclick=()=>{showFront(); setUrl("",false); window.scrollTo(0,0)};
$("cpContinue").onclick=()=>{if(!BL.c)return; useClass(BL.c); window.scrollTo(0,0)};
$("cpNew").onclick=()=>{const c=BL.c; if(!c){$("tbNew").click(); return} const key=CLASSES[c].key, had=backupBuild(c);
 LS.del(key); try{const all=JSON.parse(localStorage.getItem(META_KEY)||"{}"); delete all[key]; localStorage.setItem(META_KEY,JSON.stringify(all))}catch(e){} const ed=LS.get(EDITING,{}); delete ed[c]; LS.set(EDITING,ed);
 useClass(c); showTab("talents"); window.scrollTo(0,0);
 if(had)undoToast(c,"New build started. Your old one is kept on the class page.")};
$("cpRestoreBtn").onclick=()=>{const c=BL.c; if(restoreBuild(c)){useClass(c); showTab("talents"); window.scrollTo(0,0); undoToast(c,"Your previous build is back.")}};

/* ---- opening a saved build (public, or your own private one) ---- */
let OPEN_ERR="";
/* a link to a build that has gone: say so on the home page until the visitor moves on, not in a toast that fades */
function showMiss(msg){const el=$("missNote"); if(!el)return; toast("");
 $("missText").textContent=/private/i.test(msg)?"The author has made it private.":/read/i.test(msg)?"Its data couldn't be read. The link may have been cut short when it was copied.":"It may have been deleted or made private by its author, or removed by a moderator.";
 $("missHead").textContent=msg||"That build isn't available any more."; el.hidden=false; try{$("missHead").focus({preventScroll:true})}catch(e){} window.scrollTo(0,0)}
function hideMiss(){const el=$("missNote"); if(el)el.hidden=true}
document.addEventListener("click",e=>{const el=$("missNote"); if(!el||el.hidden)return; if(e.target.closest("#missX")||!e.target.closest("#missNote"))hideMiss()},true);
async function openListed(id,push){OPEN_ERR="";
 const nav=NAV, row=document.querySelector(`.brow[data-id="${CSS.escape(id)}"]`); if(row)row.setAttribute("aria-busy","true");
 const r=await api("GET","/api/builds/"+encodeURIComponent(id)); if(row)row.removeAttribute("aria-busy");
 if(nav!==NAV)return false;
 if(!r.ok){OPEN_ERR=r.status===404?(r.j.error||"That build isn't available any more."):(r.j.error||"Couldn't open that build."); note(OPEN_ERR); return false}
 let u; try{u=await unpack(r.j.b)}catch(e){OPEN_ERR="That build couldn't be read."; note(OPEN_ERR); return false}
 if(!ME.ready)await loadMe(); if(ME.user&&!ME.builds)await loadMyBuilds();
 if(nav!==NAV)return false;
 /* coming from Build compare (its Open A / Open B links, or Back): the compare panel goes away */
 document.body.classList.remove("comparing"); $("cmpSec").hidden=true;
 enterView(u.c,{...u.s,gameImport:typeof gameExport!=="undefined"&&gameExport&&gameExport.exported_at},{t:r.j.t,g:r.j.g,d:r.j.d},false);
 const B=r.j, listed=B.vis==="public"&&!B.hidden, mine=!!(ME.user&&myBuild(id));
 VIEW.listed={...B,c:u.c};
 const status=B.hidden?"hidden by a moderator":B.vis==="private"?"private, only you can see it":"";
 $("vbClass").innerHTML=[`<button type="button" class="bh-cls" title="More ${esc(cname(u.c))} builds">${esc(cname(u.c))}</button>`,authorHtml(B.author,u.c),esc((B.updated>B.created+3600?"updated ":"saved ")+fmtDay(B.updated)+(nowS()-B.updated<30*86400?" ("+ago(B.updated)+")":"")),esc(recheckText(B)),listed?`${B.opens} view${B.opens===1?"":"s"}`:"",patchChip(B,true),status?`<b class="vb-status">${esc(status)}</b>`:""].filter(Boolean).map(x=>`<span class="vk">${x}</span>`).join(" ");
 {const pn=patchNote(B); $("vbPatch").textContent=pn; $("vbPatch").hidden=!pn; $("vbPatch").classList.toggle("ok",!!pn&&!isOld(B))}
 $("vbVote").innerHTML=listed?voteHtml(B):""; $("vbVote").hidden=!listed; $("vbLink").hidden=!listed; $("vbLink").textContent=linkLabel(); $("vbEdit").hidden=!mine||!!B.hidden; $("vbReport").hidden=!listed||mine;
 $("viewClose").textContent=`More ${cname(u.c)} builds`; paintViewEnd();
 setUrl("l="+id,push); document.title=`${B.t} · ${cname(u.c)} build · ${BASE_TITLE}`; focusTo($("vbTitle")); return true}
/* the same two ways on, repeated where the build ends */
function paintViewEnd(){const el=$("viewEnd"); if(!el)return; const on=!!(VIEW&&!VIEW.preview&&!VIEW.cmp); el.hidden=!on; if(!on)return;
 $("veMore").textContent=$("viewClose").textContent; $("veTest").textContent=TESTING?"Back to the build":"Copy & edit"; $("veTest").classList.toggle("pri",!TESTING)}
$("veMore").onclick=()=>$("viewClose").click(); $("veTest").onclick=()=>$("copyEdit").click(); $("veTop").onclick=()=>{window.scrollTo(0,0); focusTo($("vbTitle"))};
new MutationObserver(()=>{try{paintViewEnd()}catch(e){}}).observe(document.body,{attributes:true,attributeFilter:["class"]});
/* Leaving a view hides the editor straight away, so nothing on the way out can save the viewed build as the visitor's own. */
{const _lv=leaveView; leaveView=function(){const v=_lv.apply(this,arguments); if(v)$("app").hidden=true; ["vbVote","vbEdit","vbLink","vbReport","vbPic"].forEach(id=>$(id).hidden=true); return v}}
/* build header: the class name leads to that class's builds; the "more" button holds the rarely used actions */
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".bh-cls"))$("viewClose").click()});
function moreMenu(open){const b=$("vbMore"), m=$("vbMenu"); m.hidden=!open; b.setAttribute("aria-expanded",String(open)); if(open){m.style.right="0"; m.style.left="auto"; m.style.transform="";
  {let r=m.getBoundingClientRect(); if(r.left<8){m.style.left="0"; m.style.right="auto"; r=m.getBoundingClientRect(); if(r.right>innerWidth-8)m.style.transform=`translateX(${Math.round(innerWidth-8-r.right)}px)`}}const f=m.querySelector("button:not([hidden])"); if(f)f.focus()}}
$("vbMore").onclick=()=>moreMenu($("vbMenu").hidden);
$("vbMenu").addEventListener("click",e=>{if(e.target.closest("button"))moreMenu(false)});
document.addEventListener("pointerdown",e=>{if(!$("vbMenu").hidden&&!e.target.closest(".bh-more"))moreMenu(false)},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("vbMenu").hidden){moreMenu(false); $("vbMore").focus()}});
/* Tab out of the more-actions menu closes it; a keyboard never leaves it open behind */
$("vbMenu").addEventListener("focusout",e=>{if(!$("vbMenu").hidden&&e.relatedTarget&&!e.relatedTarget.closest(".bh-more"))moreMenu(false)});
/* the Share box's result line sits just above its pinned buttons: bring it into view when it appears */
{const o=$("shOut"); if(o)new MutationObserver(()=>{if(!o.hidden){const s=o.closest(".sheet"); if(s)s.scrollTop=s.scrollHeight}}).observe(o,{attributes:true,attributeFilter:["hidden"],childList:true})}
/* keyboard focus never sits under the pinned bars: when a control takes focus behind them, the page moves it clear (WCAG 2.4.11) */
addEventListener("focusin",e=>{const el=e.target; try{if(!el||!el.matches||!el.matches(":focus-visible")||el.closest("#tb,#topbar,#sumbar,.sheet-bg,.amenu,.bh-menu"))return;
 let cover=0; for(const b of document.querySelectorAll("#tb,#topbar,#sumbar")){if(!b.offsetParent&&getComputedStyle(b).position!=="fixed")continue; const p=getComputedStyle(b).position; if(p!=="sticky"&&p!=="fixed")continue; const r=b.getBoundingClientRect(); if(r.height&&r.top<=cover+1&&r.bottom>cover)cover=r.bottom}
 const r=el.getBoundingClientRect(); if(cover&&r.top<cover+8&&r.bottom>0)scrollBy(0,Math.round(r.top-cover-12))}catch(x){}});
$("numChange").onclick=()=>{if(!VIEW||VIEW.preview||VIEW.cmp)return; if(TESTING)exitTest(); else enterTest(true)};
/* top bar: Classes shows the picker; New build starts one for the class in view, or asks which class */
function frontHead(t){const h=document.querySelector("#front .front-h"); if(h)h.textContent=t; return h}
$("tbBuilds").onclick=()=>{showClassPage("",true); window.scrollTo(0,0)};
$("tbClasses").onclick=()=>{frontHead("Choose your class"); $("homeLink").click()};
$("tbNew").onclick=()=>{const c=document.body.dataset.cls;
 if(CLASSES[c]&&!document.body.classList.contains("mypage")){if(document.body.classList.contains("viewing"))leaveView(); Promise.resolve(showClassPage(c,true)).then(()=>$("cpNew").click()); return}
 $("homeLink").click(); const h=frontHead("Choose a class for your new build"); if(h){h.tabIndex=-1; try{h.focus({preventScroll:true})}catch(e){}} window.scrollTo(0,0)};
/* leaving a build or class page for the class picker is a step Back can undo, and the address says where you are */
{const _cc=$("changeClass").onclick; $("changeClass").onclick=e=>{const had=!!location.search; if(document.body.classList.contains("viewing"))leaveView(); _cc(e); if(had)try{history.pushState({dbp:""},"",location.pathname)}catch(x){}}}
{const _hl=$("homeLink").onclick; $("homeLink").onclick=e=>{const had=!!location.search, url=location.href, st=history.state; _hl(e); if(had)try{history.replaceState(st,"",url); history.pushState({dbp:""},"",location.pathname)}catch(x){}}}
{const _vc=$("viewClose").onclick; $("viewClose").onclick=e=>{if(VIEW&&VIEW.listed){const c=VIEW.listed.c; leaveView(); showClassPage(c,true); window.scrollTo(0,0); return} return _vc(e)}}
/* Test this build gets its own step in the browser's history, and its own address (?l=<id>&test=1) for listed builds */
function testUrl(on){const id=VIEW&&VIEW.listed&&!VIEW.cmp?VIEW.listed.id:null; return location.pathname+(id?"?l="+id+(on?"&test=1":""):location.search)+(id?"":location.hash)}
function enterTest(push){if(!VIEW||VIEW.preview||VIEW.cmp)return; setTesting(true);
 try{const st={dbp:"test",test:true,pushed:!!push}; if(push)history.pushState(st,"",testUrl(true)); else history.replaceState(st,"",testUrl(true))}catch(e){}}
function exitTest(){const st=history.state||{}; if(st.test&&st.pushed){history.back(); return}
 setTesting(false); try{history.replaceState(null,"",testUrl(false))}catch(e){}}
$("condBack").onclick=()=>exitTest();
/* phones and tablets with a share sheet: Share opens it (title + link); everything else copies the link.
   The link alone unfurls in Discord with the build's name, class, weapons and picture (functions/index.js). */
const canShareSheet=()=>typeof navigator.share==="function"&&matchMedia("(pointer:coarse)").matches;
const linkLabel=()=>canShareSheet()?"Share":"Copy link";
async function copyBuildLink(url){let ok=false; try{await navigator.clipboard.writeText(url); ok=true}catch(e){}
 $("vbLink").textContent=ok?"Link copied":"Copy failed"; setTimeout(()=>$("vbLink").textContent=linkLabel(),2000)}
$("vbLink").onclick=async()=>{if(!VIEW||!VIEW.listed)return; const url=listUrl(VIEW.listed.id);
 if(canShareSheet()){try{await navigator.share({title:VIEW.listed.t,url}); return}catch(e){if(e&&e.name==="AbortError")return}}
 copyBuildLink(url)};
$("vbEdit").onclick=()=>{if(!VIEW||!VIEW.listed)return; const L=VIEW.listed; leaveView(); editSaved(L.id)};
$("vbReport").onclick=()=>{if(VIEW&&VIEW.listed)openReport("build",VIEW.listed.id,VIEW.listed.t)};

/* ---- Compare two listed builds (roadmap Phase I "Build compare", 2 Dec) ----
   Opens build A as a view (so the class context is loaded and nothing is saved), hides the build panels, and scores A and B
   under the same conditions with the planner's own maths: avg hits on specialists and elites, time to kill, effective health,
   the breakpoint table, loadout and talent differences. Same class only. ?cmp=A,B links can be shared. */
const CMP={a:null,b:null,list:[],diff:"4",combat:"max"};
BL.cmp=BL.cmp||[];
function paintCmpBar(){const bar=$("cpCmpBar"); if(!bar)return; const L=BL.cmp;
 bar.hidden=!L.length;
 $("cpCmpTxt").innerHTML=L.length===1?`<b>${esc(L[0].t)}</b> picked. Pick one more build to compare.`:L.length===2?`<b>${esc(L[0].t)}</b> vs <b>${esc(L[1].t)}</b>`:"";
 $("cpCmpGo").disabled=L.length<2;
 document.querySelectorAll(".br-cmp").forEach(b=>b.setAttribute("aria-pressed",String(L.some(x=>x.id===b.dataset.cmp))))}
document.addEventListener("click",e=>{const b=e.target.closest(".br-cmp"); if(!b)return; e.preventDefault();
 const id=b.dataset.cmp, L=BL.cmp, i=L.findIndex(x=>x.id===id);
 if(i>=0)L.splice(i,1); else {L.push({id,t:b.dataset.t}); if(L.length>2)L.shift()}
 paintCmpBar()});
$("cpCmpClear").onclick=()=>{BL.cmp=[]; paintCmpBar()};
$("cpCmpGo").onclick=()=>{if(BL.cmp.length===2)openCompare(BL.cmp[0].id,BL.cmp[1].id,true)};
{const _sc=showClassPage; showClassPage=function(c){if(BL.c!==c)BL.cmp=[]; const r=_sc.apply(this,arguments); try{paintCmpBar()}catch(e){} return r}}
{const _ll=loadList; loadList=async function(){const r=await _ll.apply(this,arguments); try{paintCmpBar()}catch(e){} return r}}

async function fetchBuild(id){const r=await api("GET","/api/builds/"+encodeURIComponent(id)); if(!r.ok)return null;
 try{const u=await unpack(r.j.b); return {id,c:u.c,s:u.s,t:r.j.t,g:r.j.g,d:r.j.d,author:r.j.author,B:r.j}}catch(e){return null}}
async function openCompare(idA,idB,push){
 const nav=NAV;
 const [A,B]=await Promise.all([fetchBuild(idA),fetchBuild(idB)]);
 if(nav!==NAV)return false;
 if(!A||!B){note("One of those builds isn't available any more."); return false}
 if(A.c!==B.c){note("Builds can only be compared within the same class."); return false}
 if(!ME.ready)await loadMe();
 enterView(A.c,{...A.s},{t:`${A.t} vs ${B.t}`,g:[],d:""},false);
 VIEW.listed={...A.B,c:A.c}; VIEW.cmp=true;
 CMP.a=A; CMP.b=B;
 document.body.classList.add("comparing"); $("cmpSec").hidden=false; $("viewClose").textContent=`Back to ${cname(A.c)} builds`;
 $("vbClass").innerHTML=[esc(CLASSES[A.c].full||cname(A.c)),"Build compare"].join(" · ");
 ["vbVote","vbEdit","vbLink","vbReport","vbCmp","vbPic"].forEach(id=>$(id).hidden=true);
 setUrl("cmp="+idA+","+idB,push); document.title=`${A.t} vs ${B.t} · ${cname(A.c)} · ${BASE_TITLE}`;
 await cmpList(A.c); drawCmp(); focusTo($("cmpH")); window.scrollTo(0,0); return true}
async function cmpList(c){const r=await api("GET","/api/builds?"+new URLSearchParams({c,sort:"top",offset:0}));
 const L=(r.ok?r.j.builds:[]).map(b=>({id:b.id,t:b.t,by:b.author&&b.author.name}));
 for(const X of [CMP.a,CMP.b])if(X&&!L.some(x=>x.id===X.id))L.unshift({id:X.id,t:X.t,by:X.author&&X.author.name});
 CMP.list=L;
 const opts=sel=>L.map(x=>`<option value="${x.id}"${x.id===sel?" selected":""}>${esc(x.t)}${x.by?" · "+esc(x.by):""}</option>`).join("");
 $("cmpSelA").innerHTML=opts(CMP.a.id); $("cmpSelB").innerHTML=opts(CMP.b.id)}
$("cmpSelA").onchange=()=>{const v=$("cmpSelA").value; if(v===CMP.b.id){openCompare(v,CMP.a.id,false)} else openCompare(v,CMP.b.id,false)};
$("cmpSelB").onchange=()=>{const v=$("cmpSelB").value; if(v===CMP.a.id){openCompare(CMP.b.id,v,false)} else openCompare(CMP.a.id,v,false)};
$("cmpSwap").onclick=()=>openCompare(CMP.b.id,CMP.a.id,false);
$("cmpDiff").onchange=()=>{CMP.diff=$("cmpDiff").value; drawCmp()};
$("cmpCombat").onclick=e=>{const b=e.target.closest("button[data-cs]"); if(!b)return; CMP.combat=b.dataset.cs;
 $("cmpCombat").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); drawCmp()};
$("vbCmp").onclick=async()=>{if(!VIEW||!VIEW.listed)return; const c=VIEW.listed.c, me=VIEW.listed.id;
 const r=await api("GET","/api/builds?"+new URLSearchParams({c,sort:"top",offset:0})); const other=r.ok&&r.j.builds.find(b=>b.id!==me);
 if(!other){note(`There's no other public ${cname(c)} build to compare with yet.`); return}
 openCompare(me,other.id,true)};
{const _lv=leaveView; leaveView=function(){document.body.classList.remove("comparing"); $("cmpSec").hidden=true; return _lv.apply(this,arguments)}}
{const _ol=openListed; openListed=async function(){const ok=await _ol.apply(this,arguments); if(ok&&VIEW&&VIEW.listed&&!VIEW.cmp){$("vbCmp").hidden=!(VIEW.listed.vis==="public"&&!VIEW.listed.hidden)} return ok}}

function cmpState(X){const s=structuredClone(X.s); s.diff=CMP.diff; s.combat=CMP.combat; s.weak=false; s.crit=false; s.w=state.w;
 if(s.diff==="h"&&!s.rank)s.rank=state.rank||40; return s}
function cmpSlot(src,sl){const keep=state, x=structuredClone(src); state=x; try{loadSlot(sl)}finally{state=keep} return FAM[x.family]&&slotOfFam(x.family)===sl?x:null}
function cmpScore(S){const out={};
 for(const sl of ["melee","ranged"]){const x=cmpSlot(S,sl); if(!x){out[sl]=null;continue}
  out[sl]=withState(x,()=>{const ev=evalAll(), g={};
   for(const G of ["Specialist","Elite"]){const rs=EN.rows.filter(r=>r.g===G).map(r=>ev[r.k]).filter(v=>isFinite(v.n)), tt=rs.filter(v=>isFinite(v.ttk));
    g[G]={n:rs.length?rs.reduce((a,v)=>a+v.n,0)/rs.length:Infinity,t:tt.length?tt.reduce((a,v)=>a+v.ttk,0)/tt.length:Infinity}}
   return {ev,g,w:weapon().n}})}
 try{out.ehp=withState(S,()=>{drawStats(); return window.LAST_EHP?{...window.LAST_EHP}:null})}catch(e){out.ehp=null}
 return out}
function cmpLoadout(S){const o=sl=>{const x=cmpSlot(S,sl); if(!x)return null; const w=sl===x.slot?x:(x.lo||{})[sl]||x;
  return {mark:w.mark, bl:chosenBl(w), perks:perkMods(w).map(perkTxt)}};
 const cur=(Array.isArray(S.cur)?S.cur:[]).map(c=>{const B=CUR_BLESS[c.b]; const bv=B?Math.max(B.min,Math.min(B.max,c.bv??B.max)):null;
  return {b:B?`+${bv}${B.unit} ${B.d}`:"No blessing", p:c.p.filter(p=>CUR_PERKS[p.k]).map(p=>`${CUR_PERKS[p.k].n} +${CUR_PERKS[p.k].t[3]}%`)}});
 return {melee:o("melee"),ranged:o("ranged"),cur}}
function cmpTalents(S){const nodes=(S.picked||[]).map(i=>NODE[i]).filter(Boolean), nm=n=>info(n).n;
 const one=t=>nodes.filter(n=>n.t===t).map(nm);
 return {key:{Ability:one("ability"),Blitz:one("tactical"),Aura:one("aura"),Keystone:one("keystone")},all:new Map(nodes.map(n=>[n.k,nm(n)]))}}
function drawCmp(){
 if(!CMP.a||!CMP.b)return;
 try{const el=$("cmpPatch"), ta=CMP.a.B||CMP.a, tb=CMP.b.B||CMP.b;
  if(ta.updated&&tb.updated){const oa=isOld(ta), ob=isOld(tb);
   el.innerHTML=`<span><span class="cx-ab a">A</span> ${patchChip(ta)}</span> <span><span class="cx-ab b">B</span> ${patchChip(tb)}</span>`+(oa!==ob?` <span class="cx-warn">One of these was saved before balance patch ${lastBal().v}. The numbers for both use current game data, but its picks may be out of date.</span>`:"");
   el.hidden=false} else el.hidden=true}catch(e){}
 const SA=cmpState(CMP.a), SB=cmpState(CMP.b);
 const A=cmpScore(SA), B=cmpScore(SB);
 try{drawStats()}catch(e){}
 const f1=x=>x!=null&&isFinite(x)?x.toFixed(1):"—", ft=x=>x!=null&&isFinite(x)?x.toFixed(1)+"s":"—";
 const nA=esc(CMP.a.t), nB=esc(CMP.b.t);
 const row=(lab,a,b,fmt,lowGood,sub)=>{const ok=a!=null&&b!=null&&isFinite(a)&&isFinite(b), d=ok&&Math.abs(a-b)>1e-6, aw=d&&((a<b)===lowGood), bw=d&&!aw;
  return `<tr><th scope="row">${lab}${sub?`<small>${sub}</small>`:""}</th><td class="${aw?"win":""}">${fmt(a)}${aw?' <span class="mv-vh"> (better)</span>':""}</td><td class="${bw?"win":""}">${fmt(b)}${bw?' <span class="mv-vh"> (better)</span>':""}</td></tr>`};
 const g=(X,sl,G,k)=>X[sl]&&X[sl].g[G][k];
 const head=`<thead><tr><th><span class="sr-only">Measure</span></th><th scope="col"><span class="cx-ab a">A</span> ${nA}</th><th scope="col"><span class="cx-ab b">B</span> ${nB}</th></tr></thead>`;
 /* verdict: breakpoints won per slot */
 /* counted from the same rows as the Breakpoints table below, one row per enemy */
 const vd=sl=>{const a=A[sl],b=B[sl]; if(!a||!b)return ""; let bw=0, aw=0, n=0;
  for(const r of EN.rows){if(!grpOk(r.g))continue; const x=a.ev[r.k], y=b.ev[r.k]; if(!x||!y||!isFinite(x.n)||!isFinite(y.n))continue; n++; if(y.n<x.n)bw++; else if(x.n<y.n)aw++}
  return `<p class="cx-vd">${sl==="melee"?"Melee":"Ranged"}: ${bw===0&&aw===0?`A and B need the same hits on all ${n} enemies below.`:`<b>B</b> needs fewer hits on <b>${bw}</b> of the ${n} enemies below; <b>A</b> needs fewer on <b>${aw}</b>.`}</p>`};
 const sum=`<section class="cx-sec"><h3 class="sec-h">At a glance</h3>${vd("melee")}${vd("ranged")}
  <div class="mv-box"><table class="cx-tbl">${head}<tbody>
  ${row("Specialists, melee",g(A,"melee","Specialist","n"),g(B,"melee","Specialist","n"),f1,true,"avg hits to kill")}
  ${row("Specialists, ranged",g(A,"ranged","Specialist","n"),g(B,"ranged","Specialist","n"),f1,true,"avg hits to kill")}
  ${row("Elites, melee",g(A,"melee","Elite","n"),g(B,"melee","Elite","n"),f1,true,"avg hits to kill")}
  ${row("Elites, ranged",g(A,"ranged","Elite","n"),g(B,"ranged","Elite","n"),f1,true,"avg hits to kill")}
  ${row("Elites, melee time",g(A,"melee","Elite","t"),g(B,"melee","Elite","t"),ft,true,"avg time to kill")}
  ${row("Elites, ranged time",g(A,"ranged","Elite","t"),g(B,"ranged","Elite","t"),ft,true,"avg time to kill")}
  ${row("Effective health",A.ehp&&A.ehp.v,B.ehp&&B.ehp.v,x=>x!=null&&isFinite(x)?Math.round(x).toLocaleString():"—",false,A.ehp&&B.ehp?`${A.ehp.t} / ${B.ehp.t} toughness · ${A.ehp.h} / ${B.ehp.h} health`:"")}
  </tbody></table></div></section>`;
 /* loadout */
 const LA=cmpLoadout(SA), LB=cmpLoadout(SB);
 const wcell=w=>w?`${esc(w.mark)}<small>${w.bl.length?esc(w.bl.join(" · ")):"No blessings"}</small><small>${w.perks.length?esc(w.perks.join(" · ")):"No perks"}</small>`:"—";
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const lrow=(lab,a,b,html)=>`<tr><th scope="row">${lab}</th><td class="${same(a,b)?"":"diff"}">${html(a)}</td><td class="${same(a,b)?"":"diff"}">${html(b)}</td></tr>`;
 const ccell=c=>c?`${esc(c.b)}<small>${c.p.length?esc(c.p.join(" · ")):"No perks"}</small>`:"—";
 const load=`<section class="cx-sec"><h3 class="sec-h">Weapons and curios</h3><p class="cx-hint">Tinted rows differ between the two builds.</p><div class="mv-box"><table class="cx-tbl">${head}<tbody>
  ${lrow("Melee",LA.melee,LB.melee,wcell)}${lrow("Ranged",LA.ranged,LB.ranged,wcell)}
  ${[0,1,2].map(i=>lrow(`Curio ${i+1}`,LA.cur[i],LB.cur[i],ccell)).join("")}</tbody></table></div></section>`;
 /* talents */
 const TA=cmpTalents(SA), TB=cmpTalents(SB);
 const onlyA=[...TA.all].filter(([k])=>!TB.all.has(k)).map(([,n])=>n), onlyB=[...TB.all].filter(([k])=>!TA.all.has(k)).map(([,n])=>n), both=[...TA.all].filter(([k])=>TB.all.has(k)).length;
 const treeOf=(S,only,tag)=>{const keep=state.picked; let P; state.picked=[...(S.picked||[])];
  try{P=pickedSet()}finally{state.picked=keep}
  let lines=""; for(const n of TREE.nodes)for(const ch of n.ch){const c=NODE[ch];lines+=treeLine(n,c,P.has(n.i)&&P.has(ch)?"lon":"")}
  const keep2=state.picked; state.picked=[...(S.picked||[])]; let nodes;
  try{nodes=TREE.nodes.map(n=>nodeSvg(n,P)).join("")}finally{state.picked=keep2}
  nodes=nodes.replace(/clip-path="url\(#clip-/g,`clip-path="url(#${tag}-clip-`).replace(/tabindex="0" role="button" aria-pressed="(true|false)"/g,'tabindex="-1"').replace(/ role="button"/g,"").replace(/ aria-pressed="(true|false)"/g,"").replace(/(<g class="tn[^>]*?) aria-label="[^"]*"/g,"$1"); /* the picture has one name for the whole tree, so the nodes inside it carry none */
  const dd=$("treeSvg").querySelector("defs"), defs=cls.icons&&dd?dd.outerHTML.replace(/id="clip-/g,`id="${tag}-clip-`):"";
  const rings=TREE.nodes.filter(n=>only.has(n.k)).map(n=>`<circle class="ring" cx="${n.x}" cy="${n.y}" r="${n.t==="keystone"||n.t==="ability"?78:n.t==="stat"?48:62}"/>`).join("");
  return `<svg class="cmp-svg${cls.icons?" icons":""} ${tag}" viewBox="${$("treeSvg").getAttribute("viewBox")}" role="img" aria-label="Talent tree of build ${tag.toUpperCase()}">${defs}<g class="links">${lines}</g>${nodes}${rings}</svg>`};
 const onlyAk=new Set([...TA.all.keys()].filter(k=>!TB.all.has(k))), onlyBk=new Set([...TB.all.keys()].filter(k=>!TA.all.has(k)));
 const tal=`<section class="cx-sec"><h3 class="sec-h">Talents</h3>
  <p class="cx-hint">${both} talent${both===1?"":"s"} in both builds · ${onlyA.length} only in A · ${onlyB.length} only in B.</p>
  <div class="cx-trees"><figure><figcaption><span class="cx-ab a">A</span><span class="t">${nA}</span></figcaption><div class="tree-box">${treeOf(SA,onlyAk,"a")}</div></figure>
  <figure><figcaption><span class="cx-ab b">B</span><span class="t">${nB}</span></figcaption><div class="tree-box">${treeOf(SB,onlyBk,"b")}</div></figure></div>
  <p class="cx-key"><span><i></i>Only in A</span><span><i class="b"></i>Only in B</span></p></section>`;
 /* breakpoints, per enemy */
 const cell=(a,b)=>{if(!a||!b)return `<td class="n sep">—</td><td class="n">—</td>`; return `<td class="n sep">${isFinite(a.n)?a.n:"—"}</td><td class="n ${b.n<a.n?"gain":b.n>a.n?"over":""}">${isFinite(b.n)?b.n:"—"}</td>`};
 let rows=""; for(const G of GROUPS){const rs=EN.rows.filter(r=>r.g===G&&grpOk(G)); if(!rs.length)continue;
  rows+=`<tr class="grp"><td colspan="5">${G}</td></tr>`;
  for(const r of rs)rows+=`<tr><td class="en">${esc(r.n)}</td>${cell(A.melee&&A.melee.ev[r.k],B.melee&&B.melee.ev[r.k])}${cell(A.ranged&&A.ranged.ev[r.k],B.ranged&&B.ranged.ev[r.k])}</tr>`}
 const bp=`<section class="cx-sec"><h3 class="sec-h">Breakpoints: hits to kill</h3><p class="cx-hint">Body hits, no crits, each build's chosen attack repeated. Green under B means B needs fewer hits than A; red means more.</p>
  <div class="bp-box"><table class="bp bp2"><thead><tr><th rowspan="2">Enemy</th><th colspan="2" class="bp-slot sep">Melee</th><th colspan="2" class="bp-slot sep">Ranged</th></tr><tr><th class="sep">A</th><th>B</th><th class="sep">A</th><th>B</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
 const links=`<div class="cx-links"><a class="btn" href="?l=${CMP.a.id}" data-open="${CMP.a.id}">Open A: ${nA}</a><a class="btn" href="?l=${CMP.b.id}" data-open="${CMP.b.id}">Open B: ${nB}</a></div>`;
 $("cmpOut2").innerHTML=sum+load+tal+bp+links;
 $("cmpDiff").value=CMP.diff;
}
async function editSaved(id){
 if(!ME.builds)await loadMyBuilds(); const m=myBuild(id); if(!m){note("That isn't one of your builds."); return}
 if(m.hidden){note("A moderator has hidden this build, so it can't be changed."); return}
 const ed0=LS.get(EDITING,{});
 if(ed0[m.c]===id&&savedFor(m.c)){useClass(m.c); showTab("talents"); window.scrollTo(0,0); toast(`Back to editing “${esc(m.t)}”. Choose Share build to save your changes.`,7000); return}
 const nav=NAV, r=await api("GET","/api/builds/"+encodeURIComponent(id));
 if(nav!==NAV)return;
 if(!r.ok){note(r.j.error||"Couldn't open that build."); return}
 let u; try{u=await unpack(r.j.b)}catch(e){note("That build couldn't be read."); return}
 const key=CLASSES[u.c].key, had=backupBuild(u.c), ed=LS.get(EDITING,{});
 try{localStorage.setItem(key,JSON.stringify({...u.s,tab:"talents"}))}catch(e){}
 try{const all=JSON.parse(localStorage.getItem(META_KEY)||"{}"); all[key]={t:r.j.t,d:r.j.d,g:r.j.g}; localStorage.setItem(META_KEY,JSON.stringify(all))}catch(e){}
 ed[u.c]=id; LS.set(EDITING,ed);
 useClass(u.c); showTab("talents"); window.scrollTo(0,0);
 if(had)undoToast(u.c,`Editing “${r.j.t}”. Your other ${cname(u.c)} build is kept on the class page.`);
 else toast(`Editing “${esc(r.j.t)}”. Choose Share build to save your changes.`,7000)}

/* ---- share dialog: copy a link, or save to your account (privately or publicly) ---- */
const SH={edit:""};
const saveChoice=()=>{const x=document.querySelector('input[name="shSave"]:checked'); return x?x.value:"none"};
function setChoice(v){document.querySelectorAll('input[name="shSave"]').forEach(x=>x.checked=x.value===v)}
const _open=openShare;
openShare=async function(){_open.apply(this,arguments); $("shErr").hidden=true; $("shListRow").hidden=true; setChoice("none"); syncMake();
 const m=await apiMode(); if(m==="off"||m==="error")return;
 if(!ME.ready)await loadMe();
 if(!ME.user&&!ME.login)return;
 const c=clsId(); $("shListRow").hidden=false; $("shClsName").textContent=cname(c);
 $("shLoggedOut").hidden=!!ME.user; $("shSaveSet").hidden=!ME.user||ME.user.banned; $("shBanned").hidden=!(ME.user&&ME.user.banned);
 if(ME.user&&ME.user.banned)$("shBanned").textContent="Your account can't save builds."+(ME.user.ban_reason?" Reason: "+ME.user.ban_reason:"")+" You can still copy a link.";
 if(!ME.user||ME.user.banned)return syncMake();
 if(!ME.builds)await loadMyBuilds();
 const ed=LS.get(EDITING,{})[c], eb=ed&&myBuild(ed);
 $("shNewRow").hidden=!eb; $("shAsNew").checked=false; SH.edit=eb?ed:"";
 if(eb){$("shEditName").textContent=eb.t; setChoice(eb.vis==="private"?"private":"public")}
 else {const last=LS.get("dbp.shareChoice",""); setChoice(["none","private","public"].includes(last)?last:"public")}
 syncMake()};
function syncMake(){const v=saveChoice(), upd=SH.edit&&!$("shAsNew").checked&&v!=="none";
 $("shMake").textContent=v==="none"?"Copy link":v==="private"?(upd?"Save changes":"Save privately"):(upd?"Save changes and copy link":"Publish and copy link");
 $("shNewRow").classList.toggle("off",v==="none")}
$("shSaveSet").addEventListener("change",e=>{if(e.target&&e.target.name==="shSave")LS.set("dbp.shareChoice",saveChoice()); syncMake(); $("shErr").hidden=true});
$("shTitle").addEventListener("input",()=>{$("shErr").hidden=true});
$("shLogin").onclick=()=>{const c=clsId(); logIn(`${location.pathname}?resume=${c}&share=1`)};
$("shareBuild").onclick=openShare;
const _make=$("shMake").onclick;
$("shMake").onclick=async()=>{
 const v=saveChoice(); if(v==="none"||$("shListRow").hidden||$("shSaveSet").hidden)return _make();
 const m=readMetaForm(); keepMeta(m); $("shErr").hidden=true; $("shOut").hidden=true;
 if(m.t.length<3){$("shErr").textContent="Give the build a title (at least 3 letters) to save it."; $("shErr").hidden=false; $("shTitle").focus(); return}
 const btn=$("shMake"), label=btn.textContent; btn.disabled=true; btn.textContent="Saving…";
 try{
  let b; try{b=new URL(await makeShareLink()).searchParams.get("b")}catch(e){throw "Couldn't pack this build."}
  const c=clsId(), ed=SH.edit, upd=ed&&!$("shAsNew").checked&&myBuild(ed); let id, r;
  let verdict; try{const vt=verdictText(window.LAST_SUM); if(vt)verdict={t:vt,p:DATA_PATCH,c:condText()+hitText()}}catch(x){}
  if(upd){r=await api("PUT","/api/builds/"+ed,{b,t:m.t,g:m.g,d:m.d,vis:v,verdict}); id=ed}
  else{r=await api("POST","/api/builds",{c,b,t:m.t,g:m.g,d:m.d,vis:v,verdict}); if(r.ok)id=r.j.id}
  if(r.status===401){ME.user=null; paintAcct(); $("shSaveSet").hidden=true; $("shLoggedOut").hidden=false; throw "You've been logged out. Log in again to save."}
  if(!r.ok)throw (r.j.error||"Couldn't save the build.");
  const e=LS.get(EDITING,{}); e[c]=id; LS.set(EDITING,e); await loadMyBuilds();
  let html;
  if(v==="public"){const url=listUrl(id); let copied=false; try{await navigator.clipboard.writeText(url); copied=true}catch(x){}
   html=`${upd?"Saved.":`Saved and listed on the ${esc(cname(c))} page.`} ${copied?"Link copied:":"Copy this link:"}<br><code>${esc(url)}</code>`}
  else html=`${upd?"Saved.":"Saved privately."} Only you can see it, in My builds on any device you log in on.`;
  $("shOut").innerHTML=html; $("shOut").hidden=false;
  SH.edit=id; $("shNewRow").hidden=false; $("shEditName").textContent=m.t; $("shAsNew").checked=false; syncMake()}
 catch(e){$("shErr").textContent=typeof e==="string"?e:"Couldn't save the build."; $("shErr").hidden=false; btn.textContent=label}
 finally{btn.disabled=false; if($("shErr").hidden)syncMake()}};

/* ---- My builds ---- */
async function showMyPage(push){const nav=showSub("myPage","mine",push,"My builds",$("myTitle"));
 $("myRows").innerHTML=""; $("myEmpty").hidden=true; myNote("");
 if(!ME.ready)await loadMe(); if(nav!==NAV)return;
 $("myOut").hidden=!!ME.user; $("myIntro").hidden=!ME.user;
 if(!ME.user){$("myOutText").textContent=ME.login?"Log in with Discord to keep builds on your account, privately or on the class pages, and get them on any device.":"Saving builds to an account isn't switched on yet. Your builds in progress are kept in this browser."; $("myLogin").hidden=!ME.login; return}
 $("myRows").innerHTML=`<li class="lst-skel"></li><li class="lst-skel"></li>`;
 await loadMyBuilds(); if(nav!==NAV)return; drawMine()}
function drawMine(){const l=ME.builds||[]; $("myEmpty").hidden=!!l.length;
 {const old=l.filter(x=>isOld(x)).length, b=lastBal(), el=$("myOld");
  el.textContent=old?`${old} of your builds ${old===1?"was":"were"} saved before balance patch ${b.v}. Open ${old===1?"it":"them"} to check the picks still suit you, then edit or use “Mark as checked”.`:""; el.hidden=!old}
 if(ME.user&&ME.user.banned)myNote("Your account can't save builds."+(ME.user.ban_reason?" Reason: "+ME.user.ban_reason:"")+" You can still open and delete the builds here.");
 $("myRows").innerHTML=l.map(x=>{const st=x.delete_at?`<b class="mr-st mr-bad">A moderator deleted this. ${x.delete_at<=nowS()?"It's being removed.":"It goes on "+esc(dateOf(x.delete_at))+"."}</b>`:x.hidden?`<b class="mr-st mr-bad">Hidden by a moderator</b>`:x.vis==="private"?`<span class="mr-st">Private</span>`:`<span class="mr-st">Public</span>`;
  const B=(a,t,c,tip)=>`<button type="button" class="btn sm${c?" "+c:""}" data-my="${a}"${tip?` title="${tip}"`:""}>${t}</button>`;
  return `<li class="my-row mrow" data-id="${x.id}" data-c="${esc(x.c)}">${picHtml(x)}<div class="mr-main"><span class="mr-t">${esc(x.t)}</span><span class="mr-sub">${st}<span class="mr-i">${esc(cname(x.c))}</span>${patchChip(x)}<span class="mr-i">saved ${patchInfo(x.updated).old?fmtDay(x.updated):ago(x.updated)}</span>${recheckT(x)?`<span class="mr-i">re-checked ${ago(recheckT(x))}</span>`:""}${x.vis==="public"&&!x.hidden?`<span class="mr-i">${x.up-x.down} score</span><span class="mr-i">${x.opens} views</span>`:""}</span></div>
  <div class="mr-act">${B("open","Open")}${x.hidden?"":`${isOld(x)?B("check","Mark as checked","","You have looked at this build since the last balance patch and it still stands. Its saved date stays as it is."):recheckT(x)?B("uncheck","Undo re-check","","Take the re-checked mark off this build"):""}${B("edit","Edit")}${B("vis",x.vis==="public"?"Make private":"Make public")}`}${B("drop","Delete","dgr")}</div></li>`}).join("")}
function myNote(t){$("myNote").textContent=t; $("myNote").hidden=!t}
$("myRows").onclick=async e=>{const b=e.target.closest("button[data-my]"); if(!b)return; const id=b.closest(".my-row").dataset.id, x=myBuild(id); if(!x)return;
 const a=b.dataset.my;
 if(a==="open"){if(await openListed(id,true))BL.c=x.c}
 else if(a==="edit")editSaved(id);
 else if(a==="uncheck"){b.disabled=true; const r=await api("PUT","/api/builds/"+id,{checked:false});
  if(!r.ok){b.disabled=false; myNote(r.j.error||"Couldn't change that."); return} await loadMyBuilds(); drawMine(); myNote(`The re-checked mark is off “${x.t}”.`)}
 else if(a==="check"){if(!b.classList.contains("arm")){b.classList.add("arm"); b.textContent=`Confirm: still good on ${DATA_PATCH}`; b.setAttribute("aria-live","polite"); setTimeout(()=>{if(b.isConnected){b.classList.remove("arm"); b.textContent="Mark as checked"}},6000); return}
  b.disabled=true; const r=await api("PUT","/api/builds/"+id,{checked:true});
  if(!r.ok){b.disabled=false; myNote(r.j.error||"Couldn't change that."); return} await loadMyBuilds(); drawMine(); myNote(`“${x.t}” is marked as re-checked for patch ${DATA_PATCH}. Its saved date hasn't changed. Use “Undo re-check” to take the mark off.`)}
 else if(a==="vis"){b.disabled=true; const to=x.vis==="public"?"private":"public", r=await api("PUT","/api/builds/"+id,{vis:to});
  if(!r.ok){b.disabled=false; myNote(r.j.error||"Couldn't change that."); return} await loadMyBuilds(); drawMine(); myNote(to==="public"?`“${x.t}” is now public on the ${cname(x.c)} page.`:`“${x.t}” is now private.`)}
 else if(a==="drop"){if(!b.classList.contains("arm")){b.classList.add("arm"); b.textContent="Confirm delete"; b.setAttribute("aria-live","polite"); setTimeout(()=>{if(b.isConnected){b.classList.remove("arm"); b.textContent="Delete"}},5000); return}
  b.disabled=true; const r=await api("DELETE","/api/builds/"+id);
  if(r.ok||r.status===404){const ed=LS.get(EDITING,{}); for(const k in ed)if(ed[k]===id)delete ed[k]; LS.set(EDITING,ed); await loadMyBuilds(); drawMine(); myNote(`“${x.t}” is deleted.`)}
  else {b.disabled=false; myNote(r.j.error||"Couldn't delete it.")}}};
$("myBuildsBtn").onclick=()=>showMyPage(true);
$("myLogin").onclick=()=>logIn(location.pathname+"?mine");
/* ---- Copy & edit (4 Dec): the open build becomes the visitor's own unsaved build for that class. Nothing is sent to the
   server, and state.copyOf only labels the editor (SHARE_DROP keeps it out of links and saved builds). ---- */
const canon=v=>Array.isArray(v)?v.map(canon):v&&typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canon(v[k])])):v;
function buildSig(s){const d={...s}; for(const k of [...SHARE_DROP,"slot"])delete d[k]; d.picked=[...(d.picked||[])].sort((a,b)=>a-b); return JSON.stringify(canon(d))}
function sameBuild(a,b){try{return buildSig(a)===buildSig(b)}catch(e){return false}}
function copyOfLine(){const el=$("edCopyOf"); if(!el)return; const k=typeof state==="object"&&state&&state.copyOf;
 el.hidden=!k; el.innerHTML=k?`Copy of ${k.id?`<a href="?l=${encodeURIComponent(k.id)}">${esc(k.t||"an untitled build")}</a>`:esc(k.t||"a shared build")}${k.by?" by "+esc(k.by):""}`:""}
{const _u=useClass; useClass=function(){const r=_u.apply(this,arguments); try{copyOfLine()}catch(e){} return r}}
function copyToEditor(){const v=leaveView(); if(!v)return; const c=v.c, key=CLASSES[c].key, had=backupBuild(c), L=v.listed, by=L&&L.author&&L.author.uid?L.author.name:"";
 try{localStorage.setItem(key,JSON.stringify({...v.s,tab:"talents",copyOf:{t:v.meta.t||"",by:by||"",id:L&&L.id||""}}));
  const all=JSON.parse(localStorage.getItem(META_KEY)||"{}"); all[key]={t:"",d:"",g:v.meta.g||[]}; localStorage.setItem(META_KEY,JSON.stringify(all))}catch(x){}
 const ed=LS.get(EDITING,{}); delete ed[c]; LS.set(EDITING,ed); setUrl("",true);
 useClass(c); showTab("talents"); window.scrollTo(0,0);
 if(had)undoToast(c,"This copy is yours to edit. The build you had before is kept."); else toast("This copy is yours to edit. The original stays as it is.",6000)}
function closeCopy(){$("copyDlg").hidden=true; if(VIEW)try{$("copyEdit").focus()}catch(e){}}
function copyAsk(){if(!VIEW||VIEW.preview||VIEW.cmp)return; const c=VIEW.c, mine=savedFor(c), ed=LS.get(EDITING,{})[c], em=ed&&myBuild(ed);
 if(!mine||!(mine.picked.length||ed)||sameBuild(mine,VIEW.s)){copyToEditor(); return}
 const n=mine.picked.length, what=[em?`“${em.t}”`:"",`${n} talent${n===1?"":"s"}`,mine.family||""].filter(Boolean).join(", ");
 $("copyH").textContent=`Replace your ${cname(c)} build?`;
 $("copyWhat").textContent=`Your editor already holds ${/^[AEIOU]/.test(cname(c))?"an":"a"} ${cname(c)} build (${what}). Copying “${VIEW.meta.t||"this build"}” takes its place. Your build is kept, so you can undo straight after.`;
 $("copyDlg").hidden=false; $("copyStay").focus()}
$("copyStay").onclick=closeCopy; $("copyGo").onclick=()=>{closeCopy(); copyToEditor()};
{const _ce=$("copyEdit").onclick; $("copyEdit").onclick=e=>{if(!VIEW||VIEW.preview)return _ce(e); if(TESTING){exitTest(); return} copyAsk()}}

/* ---- Profile and privacy ---- */
async function showProfile(push){const nav=showSub("profilePage","profile",push,"Profile and privacy",$("pfTitle"));
 $("pfErr").hidden=true; $("pfOk").hidden=true;
 if(!ME.ready)await loadMe(); if(nav!==NAV)return;
 if(!ME.user){showMyPage(false); return}
 const u=ME.user;
 document.querySelectorAll('input[name="pfMode"]').forEach(x=>x.checked=x.value===u.name_mode);
 /* a first-login placeholder ("Reject 4821") isn't a name the player chose, so the box starts empty */
 $("pfName").value=/^Reject \d+$/.test(u.name)?"":u.name; $("pfNameMsg").textContent=""; $("pfDiscordName").textContent=u.discord_name?`Shows as “${u.discord_name}”.`:"Your Discord account has no display name.";
 $("pfAvatar").checked=!!u.show_avatar; $("pfAvatar").disabled=!u.has_avatar; $("pfAvNote").textContent=u.has_avatar?"Off unless you turn it on. Other players never see your Discord account itself.":"Your Discord account has no avatar.";
 $("pfBanned").hidden=!u.banned; $("pfBanned").textContent=u.banned?"Your account can't save builds."+(u.ban_reason?" Reason: "+u.ban_reason:""):"";
 $("pfId").textContent=`Your Discord user ID (only you see this): ${u.discord_id}`;
 $("pfDelete").classList.remove("arm"); $("pfDelete").textContent="Delete my account";
 const dRadio=document.querySelector('input[name="pfMode"][value="discord"]'); dRadio.disabled=!u.discord_name_ok&&u.name_mode!=="discord";
 if(dRadio.disabled)$("pfDiscordName").textContent=u.discord_name?`“${u.discord_name}” is already used by another player here, or isn't allowed, so you can't show it.`:"Your Discord account has no display name.";
 $("pfLocked").hidden=!u.name_locked;
 document.querySelectorAll('input[name="pfMode"]').forEach(x=>{if(u.name_locked)x.disabled=true});
 paintPreview()}
const pfMode=()=>{const x=document.querySelector('input[name="pfMode"]:checked'); return x?x.value:"custom"};
function paintPreview(){const u=ME.user; if(!u)return; const m=pfMode(), nm=m==="anon"?"Anonymous Zealot":m==="discord"?(u.discord_name||u.name):($("pfName").value.trim()||u.name);
 $("pfName").disabled=m!=="custom"||u.name_locked; $("pfAvatar").disabled=!u.has_avatar||m==="anon"||(u.name_locked&&!u.show_avatar);
 $("pfPreview").innerHTML=`Your builds will show: <b>by ${esc(nm)}</b>${m==="anon"?" (with your class), and you won't have a profile page.":"."}`;
 $("pfPublic").hidden=u.name_mode==="anon"; $("pfPublic").href="?u="+u.uid}
$("profilePage").addEventListener("change",e=>{if(e.target.name==="pfMode"||e.target.id==="pfAvatar"){paintPreview(); $("pfOk").hidden=true}});
{let t; $("pfName").addEventListener("input",()=>{paintPreview(); $("pfOk").hidden=true; clearTimeout(t); const v=$("pfName").value.trim();
 if(!ME.user||v===ME.user.name){$("pfNameMsg").textContent=""; return}
 t=setTimeout(async()=>{const r=await api("GET","/api/names?n="+encodeURIComponent(v)); if($("pfName").value.trim()!==v)return;
  $("pfNameMsg").textContent=r.ok?(r.j.free?"That name is free.":(r.j.error||"That name is taken.")):""; $("pfNameMsg").className=r.ok&&r.j.free?"ok":"bad"},350)})}
$("pfSave").onclick=async()=>{const body={name_mode:pfMode(),show_avatar:$("pfAvatar").checked}; if(body.name_mode==="custom"&&$("pfName").value.trim())body.name=$("pfName").value.trim();
 $("pfErr").hidden=true; $("pfOk").hidden=true; $("pfSave").disabled=true; const r=await api("PUT","/api/me",body); $("pfSave").disabled=false;
 if(!r.ok){$("pfErr").textContent=r.j.error||"Couldn't save that."; $("pfErr").hidden=false; if(r.j.field==="name")$("pfName").focus(); return}
 ME.user=r.j.user; paintAcct(); paintPreview(); $("pfNameMsg").textContent=""; $("pfOk").textContent="Saved."; $("pfOk").hidden=false};
$("pfPublic").onclick=e=>{e.preventDefault(); if(ME.user)showUser(ME.user.uid,true)};
$("pfLogout").onclick=()=>logOut(false);
$("pfLogoutAll").onclick=()=>logOut(true);
$("pfDelete").onclick=async()=>{const b=$("pfDelete"); if(!b.classList.contains("arm")){b.classList.add("arm"); b.textContent="Yes, delete my account and all its builds"; setTimeout(()=>{if(b.classList.contains("arm")){b.classList.remove("arm"); b.textContent="Delete my account"}},6000); return}
 b.disabled=true; const r=await api("DELETE","/api/me"); b.disabled=false;
 if(!r.ok){$("pfErr").textContent=r.j.error||"Couldn't delete the account."; $("pfErr").hidden=false; return}
 LS.set(EDITING,{}); ME.user=null; ME.builds=[]; paintAcct(); showFront(); setUrl("",false); toast("Your account and its builds are deleted.",6000)};
$("profileBtn").onclick=()=>showProfile(true);

/* ---- a player's public profile ---- */
async function showUser(uid,push){if(!ID_OK.test(uid||""))return;
 const nav=showSub("userPage","u="+uid,push,"Player",$("upName"));
 $("upName").textContent=""; $("upMeta").textContent=""; $("upAv").innerHTML=""; $("upRows").innerHTML=`<li class="lst-skel"></li>`; $("upEmpty").hidden=true; $("upReport").hidden=true;
 const r=await api("GET","/api/users/"+uid); if(nav!==NAV)return;
 $("upRows").innerHTML="";
 if(!r.ok){$("upName").textContent="Player not found"; $("upEmpty").innerHTML=`<b>${esc(r.j.error||"That player isn't here.")}</b><span>They may have deleted their account or chosen to stay anonymous.</span>`; $("upEmpty").hidden=false; return}
 const U=r.j.user, mine=ME.user&&ME.user.uid===uid; document.title=`${U.name} · ${BASE_TITLE}`;
 $("upName").textContent=U.name; $("upAv").innerHTML=avatarHtml(U,48); $("upMeta").textContent=`Joined ${dateOf(r.j.joined)} · ${r.j.builds.length} public build${r.j.builds.length===1?"":"s"}`;
 $("upReport").hidden=!!mine; $("upReport").onclick=()=>openReport("user",uid,U.name);
 $("upRows").innerHTML=r.j.builds.map(b=>rowHtml(b,true)).join("");
 if(!r.j.builds.length){$("upEmpty").innerHTML=`<b>No public builds yet.</b>`; $("upEmpty").hidden=false}}

/* ---- reporting ---- */
let REP=null;
function openReport(kind,target,label){REP={kind,target}; $("repH").textContent=kind==="build"?"Report this build":"Report this player";
 /* Picture: only for a build that shows its own picture (a class banner is the site's) */
 {const pl=document.querySelector('input[name="repWhy"][value="picture"]'); if(pl)pl.closest("label").hidden=!(kind==="build"&&VIEW&&VIEW.listed&&VIEW.listed.id===target&&VIEW.listed.img)}
 $("repWhat").textContent=label?`“${label}”`:""; document.querySelectorAll('input[name="repWhy"]').forEach(x=>x.checked=false); $("repNote").value=""; $("repErr").hidden=true;
 $("repDlg").hidden=false; document.querySelector('input[name="repWhy"]').focus()}
function closeReport(){$("repDlg").hidden=true}
$("repClose").onclick=closeReport;
$("repDlg").addEventListener("keydown",e=>{if(e.key==="Escape")closeReport()});
$("repSend").onclick=async()=>{const w=document.querySelector('input[name="repWhy"]:checked');
 if(!w){$("repErr").textContent="Choose what's wrong first."; $("repErr").hidden=false; return}
 $("repSend").disabled=true; const r=await api("POST","/api/reports",{kind:REP.kind,target:REP.target,reason:w.value,note:$("repNote").value}); $("repSend").disabled=false;
 if(!r.ok){$("repErr").textContent=r.j.error||"Couldn't send the report."; $("repErr").hidden=false; return}
 closeReport(); toast(r.j.already?"You've already reported this. A moderator will look at it.":"Thanks. A moderator will look at it.",5000)};

/* ---- moderation ---- */
const MD={tab:"reports",data:null,logBefore:null};
const ACT_TEXT={"hide-build":"hid build","delete-pending-build":"set to delete in 7 days: build","delete-build":"deleted build","restore-build":"restored build","cancel-delete-build":"cancelled deleting build","close-report":"closed a report on",
 "ban":"banned","ban+hide":"banned and hid the builds of","unban":"unbanned","reset-name":"reset the name of","unlock-name":"unlocked the name of","avatar-off":"turned off the avatar of","make-mod":"made a moderator:","remove-mod":"removed moderator","hide-builds":"hid all builds of","delete":"deleted the account of","remove-picture":"removed the picture of build","block-pictures":"stopped from adding pictures:","unblock-pictures":"let add pictures again:"};
const REASON_TEXT={offensive:"Offensive",spam:"Spam",impersonation:"Impersonation",broken:"Broken or misleading",picture:"Picture",other:"Other"};
async function showMod(push){const nav=showSub("modPage","mod",push,"Moderation",$("mdTitle"));
 if(!ME.ready)await loadMe(); if(nav!==NAV)return;
 const u=ME.user; if(!u||!(u.role==="mod"||u.role==="owner")||u.banned){$("mdRole").textContent=""; $("mdBody").innerHTML=`<div class="lst-empty"><b>Only moderators can see this page.</b>${!u&&ME.login?`<span>If you're a moderator, log in first.</span><button type="button" class="btn pri login-btn" id="mdLogin">Log in with Discord</button>`:""}</div>`; $("mdTabs").hidden=true; const l=$("mdLogin"); if(l)l.onclick=()=>logIn(location.pathname+"?mod"); return}
 $("mdTabs").hidden=false; document.querySelectorAll("#mdTabs .md-owner").forEach(b=>b.hidden=u.role!=="owner");
 $("mdRole").textContent=u.role==="owner"?"You're the site owner.":"You're a moderator. Your deletions wait 7 days so the site owner can review them.";
 await mdLoad(); mdDraw()}
async function mdLoad(){const r=await api("GET","/api/mod/overview"); MD.data=r.ok?r.j:null; if(!r.ok)mdNote(r.j.error||"Couldn't load moderation.");
 $("mdNRep").textContent=MD.data?MD.data.reports.length:""; $("mdNHid").textContent=MD.data?MD.data.hidden.length:""}
function mdNote(t){$("mdNote").textContent=t; $("mdNote").hidden=!t}
const owner=()=>ME.user&&ME.user.role==="owner";
function mdBtn(act,label,data,cls){return `<button type="button" data-md-act="${act}" ${Object.entries(data).map(([k,v])=>`data-${k}="${esc(String(v))}"`).join(" ")} class="btn sm${cls==="danger"?" dgr":cls?" "+cls:""}">${label}</button>`}
async function mdDraw(){$("mdTabs").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.md===MD.tab));
 const D=MD.data, body=$("mdBody"); if(!D){body.innerHTML=""; return}
 if(MD.tab==="reports"){body.innerHTML=D.reports.length?`<ol class="lst-rows mo-rows">${D.reports.map(r=>{
   const site=(x,shown)=>x&&x!==shown?` (site name ${esc(x)})`:"";
   const what=r.kind==="build"?(r.b_title!=null?`Build <a href="?l=${r.target}" data-open="${r.target}">“${esc(r.b_title)}”</a> <span class="mo-sub">${esc(cname(r.b_cls))} · by ${esc(r.b_owner_name||"?")}${site(r.b_owner_site,r.b_owner_name)}${r.b_hidden?" · already hidden":""}</span>`:`<span class="mo-sub">A build that's been deleted</span>`)
     :(r.u_name!=null?`Player <a href="?u=${r.target}" data-user="${r.target}">${esc(r.u_name)}</a>${site(r.u_site,r.u_name)}${r.u_banned?` <span class="mo-sub">· banned</span>`:""}`:`<span class="mo-sub">An account that's been deleted</span>`);
   const pa=r.kind==="build"&&r.b_title!=null&&D.pics&&(r.b_pic||r.reason==="picture")?(r.b_pic?mdBtn("remove-picture","Remove picture",{id:r.target,label:r.b_title}):"")+(r.b_owner_blocked?`<span class="mr-st">Can't add pictures</span>`:mdBtn("block-pictures","Block from pictures",{build:r.target,label:r.b_owner_name||r.b_title})):"";
   const acts=pa+(r.kind==="build"&&r.b_title!=null?(r.b_hidden?"":mdBtn("hide-build","Hide",{id:r.target,label:r.b_title}))+mdBtn("delete-build","Delete",{id:r.target,label:r.b_title},"danger")
     :r.kind==="user"&&r.u_name!=null&&owner()?mdBtn("reset-name","Reset name",{uid:r.target,label:r.u_name})+(r.u_banned?"":mdBtn("ban","Ban",{uid:r.target,label:r.u_name},"danger")):"");
   return `<li class="md-row mrow"><div class="mr-main"><span class="mo-what">${what}</span><span class="mo-why"><b>${esc(REASON_TEXT[r.reason]||r.reason)}</b>${r.note?` · “${esc(r.note)}”`:""} · ${ago(r.at)}</span></div><div class="mr-act">${acts}${mdBtn("close","Nothing wrong",{rep:r.id})}</div></li>`}).join("")}</ol>`
   :`<div class="lst-empty"><b>No open reports.</b><span>When players report a build or a name, it shows up here.</span></div>`}
 else if(MD.tab==="hidden"){body.innerHTML=D.hidden.length?`<ol class="lst-rows mo-rows">${D.hidden.map(b=>`<li class="md-row mrow"><div class="mr-main"><span class="mo-what"><a href="?l=${b.id}" data-open="${b.id}">“${esc(b.t)}”</a> <span class="mo-sub">${esc(cname(b.cls))} · by ${esc(b.owner_name||"?")}</span></span>
   <span class="mo-why">${b.delete_at?`<b>${b.delete_at<=nowS()?"Deleting now":"Deleting on "+esc(dateOf(b.delete_at))}</b>`:"Hidden"}</span></div><div class="mr-act">${owner()?mdBtn("restore","Restore",{id:b.id,label:b.t})+(b.delete_at?mdBtn("cancel","Cancel deletion",{id:b.id,label:b.t}):"")+mdBtn("delete-build","Delete now",{id:b.id,label:b.t},"danger"):(b.delete_at?"":mdBtn("delete-build","Delete",{id:b.id,label:b.t},"danger"))}</div></li>`).join("")}</ol>`
   :`<div class="lst-empty"><b>No hidden builds.</b></div>`}
 else if(MD.tab==="users"){body.innerHTML=`<div class="lst-tools mo-tools"><input class="fld" type="search" id="mdQ" placeholder="Find a player by site or Discord name" aria-label="Find a player" maxlength="40"></div><ol class="lst-rows mo-rows" id="mdUsers"><li class="lst-skel"></li></ol>`;
   let t; $("mdQ").oninput=()=>{clearTimeout(t); t=setTimeout(mdUsers,300)}; mdUsers()}
 else if(MD.tab==="log"){MD.logBefore=null; body.innerHTML=`<ol class="lst-rows mo-rows" id="mdLog"></ol><button type="button" class="btn lst-more" id="mdLogMore" hidden>Show older</button>`; $("mdLogMore").onclick=mdLog; mdLog()}}
async function mdUsers(){const q=$("mdQ")?$("mdQ").value.trim():""; const r=await api("GET","/api/mod/users"+(q?"?q="+encodeURIComponent(q):"")); const el=$("mdUsers"); if(!el)return;
 if(!r.ok){el.innerHTML=""; mdNote(r.j.error||"Couldn't load players."); return}
 el.innerHTML=r.j.users.length?r.j.users.map(x=>`<li class="md-row mrow"><div class="mr-main"><span class="mo-what">${x.name_mode==="anon"?esc(x.name):`<a href="?u=${x.uid}" data-user="${x.uid}">${esc(x.name)}</a>`} <span class="mo-sub">Discord: ${esc(x.discord_name||"–")}${x.name_mode==="anon"?" · anonymous":""}</span></span>
  <span class="mo-why">${x.role!=="user"?`<span class="mr-st">${x.role==="owner"?"Site owner":"Moderator"}</span> `:""}${x.banned?`<b class="mr-st mr-bad">Banned${x.ban_reason?": "+esc(x.ban_reason):""}</b> `:""}${x.name_locked&&!x.banned?`<span class="mr-st">Name locked</span> `:""}${x.builds} build${x.builds===1?"":"s"} (${x.public_builds} public) · joined ${esc(dateOf(x.created))}</span></div>
  <div class="mr-act">${x.role==="owner"?"":(x.banned?mdBtn("unban","Unban",{uid:x.uid,label:x.name}):mdBtn("ban","Ban",{uid:x.uid,label:x.name},"danger"))+mdBtn("reset-name","Reset name",{uid:x.uid,label:x.name})+(x.name_locked&&!x.banned?mdBtn("unlock-name","Unlock name",{uid:x.uid,label:x.name}):"")+mdBtn("avatar-off","Avatar off",{uid:x.uid,label:x.name})+(MD.data&&MD.data.pics?(x.pic_blocked?mdBtn("unblock-pictures","Allow pictures",{uid:x.uid,label:x.name}):mdBtn("block-pictures","Block from pictures",{uid:x.uid,label:x.name})):"")
   +(x.role==="mod"?mdBtn("remove-mod","Remove moderator",{uid:x.uid,label:x.name}):x.banned?"":mdBtn("make-mod","Make moderator",{uid:x.uid,label:x.name}))+(x.public_builds?mdBtn("hide-builds","Hide their builds",{uid:x.uid,label:x.name}):"")+mdBtn("delete-user","Delete account",{uid:x.uid,label:x.name},"danger")}</div></li>`).join("")
  :`<li class="lst-empty"><b>No players match.</b></li>`}
async function mdLog(){const r=await api("GET","/api/mod/log"+(MD.logBefore?"?before="+MD.logBefore:"")); const el=$("mdLog"); if(!el)return;
 if(!r.ok){mdNote(r.j.error||"Couldn't load the log."); return}
 el.insertAdjacentHTML("beforeend",r.j.entries.map(x=>`<li class="md-row mrow"><div class="mr-main"><span class="mo-what"><b>${esc(x.actor_name)}</b> ${esc(ACT_TEXT[x.action]||x.action)} <b>${esc(x.label)}</b></span><span class="mo-why">${esc(new Date(x.at*1000).toLocaleString())}${x.reason?` · Reason: ${esc(x.reason)}`:""}</span></div></li>`).join(""));
 if(!el.children.length)el.innerHTML=`<li class="lst-empty"><b>Nothing yet.</b><span>Every moderation action is recorded here.</span></li>`;
 MD.logBefore=r.j.entries.length?r.j.entries[r.j.entries.length-1].id:MD.logBefore; $("mdLogMore").hidden=!r.j.more}
$("mdTabs").onclick=e=>{const b=e.target.closest("button[data-md]"); if(!b)return; MD.tab=b.dataset.md; mdNote(""); mdDraw()};
const NEEDS_FORM={"remove-picture":"Remove picture","block-pictures":"Block from pictures","hide-build":"Hide build","delete-build":"Delete build","ban":"Ban player","reset-name":"Reset name","hide-builds":"Hide their builds","delete-user":"Delete account"};
$("mdBody").addEventListener("click",async e=>{const b=e.target.closest("button[data-md-act]"); if(!b)return; const a=b.dataset.mdAct, row=b.closest(".md-row");
 if(NEEDS_FORM[a]&&!b.dataset.go){row.querySelectorAll(".md-form").forEach(f=>f.remove());
  const del=a==="delete-build"?(owner()?"This removes the build for good.":"The build is hidden now and removed for good in 7 days, unless the site owner cancels."):a==="delete-user"?"This removes the account and every build in it for good. If they're banned, the ban stays on their Discord account.":a==="ban"?"They can still browse and use the planner, but can't save builds or change their name. The ban stays even if they delete their account.":a==="reset-name"?"Their name is locked until you unlock it.":a==="remove-picture"?"The build goes back to its class banner straight away.":a==="block-pictures"?"They can still save builds, but can't add pictures until a moderator allows it again. The block stays even if they delete their account.":"";
  const seen=a==="ban"?"the player sees this, and it's saved in the activity log":"optional, saved in the activity log";
  row.insertAdjacentHTML("beforeend",`<div class="md-form mo-form"><p>${esc(NEEDS_FORM[a])}: <b>${esc(b.dataset.label||"")}</b>. ${esc(del)}</p><label class="mo-lab">Reason <small>${seen}</small><input maxlength="200" class="fld md-reason"></label>${a==="ban"?`<label class="ac-chk"><input type="checkbox" class="md-hide"> Also hide their public builds</label>`:""}
   <div class="ac-act"><button type="button" class="btn sm ${/delete|ban|remove|block/.test(a)?"dgr":"pri"}" data-md-go>${esc(NEEDS_FORM[a])}</button><button type="button" class="btn sm" data-md-cancel>Cancel</button></div></div>`);
  const f=row.querySelector(".md-form"); f.querySelector(".md-reason").focus();
  f.querySelector("[data-md-cancel]").onclick=()=>{f.remove(); b.focus()};
  f.querySelector("[data-md-go]").onclick=()=>mdRun(a,b.dataset,f.querySelector(".md-reason").value,!!(f.querySelector(".md-hide")||{}).checked,f.querySelector("[data-md-go]"));
  return}
 mdRun(a,b.dataset,"",false,b)});
async function mdRun(a,d,reason,hideBuilds,btn){btn.disabled=true; let r;
 if(a==="close")r=await api("POST","/api/mod/reports/"+d.rep,{reason});
 else if(a==="remove-picture")r=await api("DELETE","/api/builds/"+d.id+"/picture",{reason});
 else if(a==="block-pictures"||a==="unblock-pictures")r=await api("POST","/api/mod/pictures",{action:a==="block-pictures"?"block":"unblock",...(d.build?{build:d.build}:{uid:d.uid}),reason});
 else if(["hide-build","delete-build","restore","cancel"].includes(a))r=await api("POST","/api/mod/builds/"+d.id,{action:{"hide-build":"hide","delete-build":"delete"}[a]||a,reason});
 else r=await api("POST","/api/mod/users/"+d.uid,{action:a==="delete-user"?"delete":a,reason,hideBuilds});
 btn.disabled=false;
 if(!r.ok){mdNote(r.j.error||"That didn't work."); return}
 const done={"close":"Report closed.","hide-build":"Build hidden.","delete-build":r.j.delete_at?`Build hidden, and deleted for good on ${dateOf(r.j.delete_at)} unless the site owner cancels.`:"Build deleted.","restore":"Build restored.","cancel":"Deletion cancelled. The build stays hidden.",
  "ban":"Player banned.","unban":"Player unbanned. Builds hidden by the ban stay hidden until you restore them.","reset-name":"Name reset and locked.","unlock-name":"They can change their name again.","avatar-off":"Avatar turned off.","make-mod":"They're a moderator now.","remove-mod":"Moderator removed.","hide-builds":"Their builds are hidden.","delete-user":"Account deleted.","remove-picture":"Picture removed. The build shows its class banner again.","block-pictures":"They can't add pictures now.","unblock-pictures":"They can add pictures again."}[a];
 mdNote(done||"Done."); await mdLoad(); if(MD.tab==="users")mdUsers(); else mdDraw()}
$("modBtn").onclick=()=>showMod(true);

/* ---- dialogs: focus stays inside while open, Escape or a click on the backdrop closes, focus returns to the opener ---- */
/* the opener is the last thing focused outside any dialog: a dialog that moves focus into itself as it opens (login, report)
   used to record its own field as the opener and so gave focus back to nothing. A choice in the build's "more" menu returns to the menu's button. */
let LAST_OUT=null; document.addEventListener("focusin",e=>{if(!e.target.closest(".sheet-bg"))LAST_OUT=e.target},true);
function trapDialog(bgId,close){const bg=$(bgId); let opener=null;
 new MutationObserver(()=>{if(!bg.hidden){opener=bg.contains(document.activeElement)?LAST_OUT:document.activeElement; if(opener&&opener.closest&&opener.closest("#vbMenu"))opener=$("vbMore")} else if(opener&&opener.isConnected&&document.activeElement&&(document.activeElement===document.body||bg.contains(document.activeElement))){try{opener.focus()}catch(e){}}}).observe(bg,{attributes:true,attributeFilter:["hidden"]});
 bg.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation(); close(); return} if(e.key!=="Tab")return;
  const f=[...bg.querySelectorAll('button,input,select,textarea,a[href],[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled&&x.offsetParent!==null); if(!f.length)return;
  const first=f[0], last=f[f.length-1]; if(e.shiftKey&&document.activeElement===first){e.preventDefault(); last.focus()} else if(!e.shiftKey&&document.activeElement===last){e.preventDefault(); first.focus()}});
 bg.addEventListener("mousedown",e=>{if(e.target===bg)close()})}
trapDialog("shareDlg",()=>closeShare()); trapDialog("repDlg",closeReport); trapDialog("copyDlg",closeCopy); trapDialog("fakeDlg",closeFake);
$("fkName").addEventListener("keydown",e=>{if(e.key==="Enter")$("fkGo").click()});

/* ---- links: ?l=<id> build, ?class=<id>, ?builds (every class), ?mine, ?profile, ?u=<uid>, ?mod, ?login=<result>, ?resume=<class>&share=1 ---- */
async function route(){const q=new URLSearchParams(location.search);
 const lg=q.get("login");
 if(lg){q.delete("login"); try{history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:"")+location.hash)}catch(e){}
  if(lg==="ok"){await loadMe(); if(ME.user){loadMyBuilds(); toast(`Logged in as ${esc(selfLabel(ME.user))}.`,4000)}}
  else toast(esc({off:"Discord login isn't switched on yet.",cancelled:"Login cancelled.",failed:"Couldn't log in with Discord. Try again."}[lg]||"Couldn't log in."),6000)}
 if(q.get("resume")&&CLASSES[q.get("resume")]){const c=q.get("resume"), share=q.get("share"); setUrl("",false); useClass(c); if(share){if(!ME.ready)await loadMe(); openShare()} return}
 if(q.get("cmp")){const [a,b]=(q.get("cmp")||"").split(","); if(!a||!b||!await openCompare(a,b,false)){setUrl("",false); showFront()} return}
 if(q.get("l")){const want=q.has("test"); if(!await openListed(q.get("l"),false)){setUrl("",false); showFront(); bindCards(); drawCounts(); if(OPEN_ERR)showMiss(OPEN_ERR)} else if(want)enterTest(false); return}
 if(q.has("builds")){showClassPage("",false); return}
 if(q.get("class")&&CLASSES[q.get("class")]){showClassPage(q.get("class"),false); return}
 if(q.has("mine"))return showMyPage(false);
 if(q.has("profile"))return showProfile(false);
 if(q.has("mod"))return showMod(false);
 if(q.get("u"))return showUser(q.get("u"),false);
 if(!document.body.classList.contains("viewing")&&!$("front").hidden){bindCards(); drawCounts()}}
window.addEventListener("popstate",()=>{const q=new URLSearchParams(location.search), st=history.state||{};
 hideMiss();
 /* stepping into or out of Test this build on the build that is already open */
 if(VIEW&&!VIEW.preview&&!VIEW.cmp&&(VIEW.listed?q.get("l")===VIEW.listed.id:!q.get("l")&&!q.get("class")&&!q.has("builds")&&!q.get("cmp")&&!q.has("mine")&&!q.has("profile")&&!q.has("mod")&&!q.get("u"))&&(TESTING||st.test||q.has("test"))){setTesting(!!(st.test||q.has("test"))); return}
 /* Forward (or Back) onto an editor step: the editor writes its class into the step (showTab), so it opens again, not the home page */
 if(!location.search&&st.ed&&CLASSES[st.ed]){if(VIEW)leaveView(); useClass(st.ed); return}
 if(q.has("builds"))showClassPage("",false);
 else if(q.get("class")&&CLASSES[q.get("class")])showClassPage(q.get("class"),false);
 else if(q.has("mine"))showMyPage(false); else if(q.has("profile"))showProfile(false); else if(q.has("mod"))showMod(false);
 else if(q.get("u"))showUser(q.get("u"),false);
 else if(q.get("cmp")){const [a,b]=q.get("cmp").split(","); openCompare(a,b,false)}
 else if(q.get("l")){const want=q.has("test"); openListed(q.get("l"),false).then(ok=>{if(ok&&want)setTesting(true)})}
 else if(document.body.classList.contains("cpage")||document.body.classList.contains("mypage")||(VIEW&&VIEW.listed)){if(VIEW)leaveView(); showFront()}});
apiMode().then(m=>{if(m==="live"||m==="sample")loadMe().then(()=>{if(ME.user)loadMyBuilds().then(()=>{if(!$("clsPage").hidden&&BL.c)paintContinue(BL.c)})})});
/* ---- build pictures (Dec 2026): the author's own 16:9 picture on a saved build ----
   The browser crops and re-encodes it (JPEG 1280x720 for link previews and 320x180 for lists; this also drops location
   data); the server checks and stores it (functions/api/builds/[id]/picture.js). */
async function apiForm(method,path,fd){const m=await apiMode();
 if(m==="sample")return sampleApi(method,path,fd);
 if(m!=="live")return {ok:false,status:503,j:{error:"Custom pictures aren't switched on yet."}};
 try{const ac=new AbortController(), t=setTimeout(()=>ac.abort(),30000);
  const r=await fetch(path,{method,body:fd,signal:ac.signal,cache:"no-store",credentials:"same-origin"}); clearTimeout(t);
  let j={}; try{j=await r.json()}catch(e){} return {ok:r.ok,status:r.status,j}}
 catch(e){return {ok:false,status:0,j:{error:"Couldn't reach the server. Check your connection and try again."}}}}
const PC={img:null,w:0,h:0,z:1,x:0,y:0,base:1};   /* x,y: the picture's top-left in 1280x720 output pixels */
const OUT_W=1280, OUT_H=720;
function pcClamp(){const s=PC.base*PC.z, w=PC.w*s, h=PC.h*s; PC.x=Math.min(0,Math.max(OUT_W-w,PC.x)); PC.y=Math.min(0,Math.max(OUT_H-h,PC.y))}
function pcDraw(cv,W,H){const ctx=cv.getContext("2d"), k=W/OUT_W, s=PC.base*PC.z*k; ctx.imageSmoothingQuality="high";
 ctx.fillStyle="#0a0c10"; ctx.fillRect(0,0,W,H); ctx.drawImage(PC.img,PC.x*k,PC.y*k,PC.w*s,PC.h*s)}
function pcZoom(z,cx,cy){cx=cx==null?OUT_W/2:cx; cy=cy==null?OUT_H/2:cy; const s0=PC.base*PC.z, s1=PC.base*z;
 PC.x=cx-(cx-PC.x)*s1/s0; PC.y=cy-(cy-PC.y)*s1/s0; PC.z=z; pcClamp(); pcDraw($("shPicCv"),640,360)}
function picMsg(t,bad){const el=$("shPicMsg"); el.textContent=t||""; el.hidden=!t; el.classList.toggle("bad",!!bad)}
function picBuild(){return SH.edit?myBuild(SH.edit):null}
/* shows the Picture part of the share dialog for the build being edited */
function paintPic(){const set=$("shPicSet"), b=picBuild(), on=!!(ME.user&&!ME.user.banned&&ME.pics);
 set.hidden=!on||$("shSaveSet").hidden; if(set.hidden)return;
 const own=document.querySelector('input[name="shPic"][value="own"]'), cls=document.querySelector('input[name="shPic"][value="class"]');
 const has=!!(b&&b.img), blocked=!!ME.pics.blocked;
 own.disabled=!b||(blocked&&!has); $("shPicNeed").hidden=!!b;   /* blocked: no new pictures, but one already there can still be seen and removed */
 if(!b)$("shPicNeed").textContent="Save the build first, then you can add your own picture.";
 if(blocked){$("shPicNeed").hidden=false; $("shPicNeed").textContent="A moderator has stopped your account from adding pictures."}
 if(!PC.keepChoice){own.checked=has; cls.checked=!own.checked}
 const ownOn=own.checked&&!own.disabled;
 $("shPicOwn").hidden=!ownOn; $("shPicOff").hidden=true;
 $("shPicNow").hidden=!has; if(has)$("shPicNowImg").src=picSrc(b,false);
 $("shPicChange").hidden=blocked; $("shPicPick").hidden=has||blocked||!$("shPicCrop").hidden; if(!ownOn||blocked)pcCancel(true)}
function pcCancel(quiet){$("shPicCrop").hidden=true; if(PC.img&&PC.img.close)PC.img.close(); PC.img=null; $("shPicFile").value=""; if(!quiet){const b=picBuild(); $("shPicPick").hidden=!!(b&&b.img); ($("shPicPick").hidden?$("shPicChange"):$("shPicPick")).focus()}}
$("shPicSet").addEventListener("change",e=>{if(e.target.name!=="shPic")return; picMsg("");
 const b=picBuild(); if(e.target.value==="class"&&b&&b.img){$("shPicOwn").hidden=true; $("shPicOff").hidden=false; $("shPicOffGo").focus(); return}
 PC.keepChoice=true; paintPic(); PC.keepChoice=false});
$("shPicOffKeep").onclick=()=>{document.querySelector('input[name="shPic"][value="own"]').checked=true; paintPic(); ($("shPicChange").hidden?$("shPicRemove"):$("shPicChange")).focus()};
$("shPicOffGo").onclick=()=>picRemove();
$("shPicRemove").onclick=()=>picRemove();
async function picRemove(){const b=picBuild(); if(!b)return; const r=await api("DELETE","/api/builds/"+b.id+"/picture");
 if(!r.ok){picMsg(r.j.error||"Couldn't remove the picture.",true); return}
 await loadMyBuilds(); paintPic(); document.querySelector('input[name="shPic"][value="class"]').focus(); picMsg("Picture removed. The build shows its class banner again.")}
$("shPicPick").onclick=()=>$("shPicFile").click();
$("shPicChange").onclick=()=>$("shPicFile").click();
$("shPicFile").onchange=async()=>{const f=$("shPicFile").files[0]; if(!f)return; picMsg("");
 if(f.size>30*1024*1024){picMsg("That file is too big to open (30 MB at most).",true); return}
 let img=null; try{img=await createImageBitmap(f,{imageOrientation:"from-image"})}catch(e){try{img=await createImageBitmap(f)}catch(x){}}
 if(!img){picMsg("That file can't be opened here. Try a JPEG, PNG or WebP picture.",true); return}
 if(PC.img&&PC.img.close)PC.img.close();
 Object.assign(PC,{img,w:img.width,h:img.height,z:1,base:Math.max(OUT_W/img.width,OUT_H/img.height)});
 PC.x=(OUT_W-PC.w*PC.base)/2; PC.y=(OUT_H-PC.h*PC.base)/2;
 $("shPicZoom").value=1; $("shPicCrop").hidden=false; $("shPicPick").hidden=true; pcDraw($("shPicCv"),640,360); $("shPicFrame").focus()};
$("shPicZoom").oninput=()=>{if(PC.img)pcZoom(+$("shPicZoom").value)};
{const fr=$("shPicFrame"); let drag=null;
 const k=()=>OUT_W/fr.clientWidth;
 fr.addEventListener("pointerdown",e=>{if(!PC.img)return; drag={x:e.clientX,y:e.clientY,ox:PC.x,oy:PC.y}; fr.setPointerCapture(e.pointerId); e.preventDefault()});
 fr.addEventListener("pointermove",e=>{if(!drag)return; PC.x=drag.ox+(e.clientX-drag.x)*k(); PC.y=drag.oy+(e.clientY-drag.y)*k(); pcClamp(); pcDraw($("shPicCv"),640,360)});
 const end=()=>{drag=null}; fr.addEventListener("pointerup",end); fr.addEventListener("pointercancel",end);
 fr.addEventListener("wheel",e=>{if(!PC.img)return; e.preventDefault(); const b=fr.getBoundingClientRect(), z=Math.min(4,Math.max(1,PC.z*(e.deltaY<0?1.08:1/1.08)));
  pcZoom(z,(e.clientX-b.left)*k(),(e.clientY-b.top)*k()); $("shPicZoom").value=z},{passive:false});
 fr.addEventListener("keydown",e=>{if(!PC.img)return; const st=e.shiftKey?80:20, d={ArrowLeft:[st,0],ArrowRight:[-st,0],ArrowUp:[0,st],ArrowDown:[0,-st]}[e.key];
  if(d){e.preventDefault(); PC.x+=d[0]; PC.y+=d[1]; pcClamp(); pcDraw($("shPicCv"),640,360); return}
  if(e.key==="+"||e.key==="="||e.key==="-"){e.preventDefault(); const z=Math.min(4,Math.max(1,PC.z*(e.key==="-"?1/1.1:1.1))); pcZoom(z); $("shPicZoom").value=z}})}
$("shPicCancel").onclick=()=>{pcCancel(); picMsg("")};
const toJpeg=(cv,q)=>new Promise(res=>cv.toBlob(b=>res(b),"image/jpeg",q));
$("shPicSave").onclick=async()=>{const b=picBuild(); if(!b||!PC.img)return; const btn=$("shPicSave"), label=btn.textContent; btn.disabled=true; btn.textContent="Saving…"; picMsg("");
 try{const big=document.createElement("canvas"); big.width=OUT_W; big.height=OUT_H; pcDraw(big,OUT_W,OUT_H);
  const sm=document.createElement("canvas"); sm.width=320; sm.height=180; const c2=sm.getContext("2d"); c2.imageSmoothingQuality="high"; c2.drawImage(big,0,0,320,180);
  let l=null; for(const q of [.86,.78,.7,.6,.5]){l=await toJpeg(big,q); if(l&&l.size<=900*1024)break}
  const s=await toJpeg(sm,.82); if(!l||!s)throw "Couldn't make the picture in this browser.";
  if(l.size+s.size>1048576)throw "That picture is too detailed to fit in 1 MB. Try zooming in or another picture.";
  const fd=new FormData(); fd.append("l",l,"picture-1280.jpg"); fd.append("s",s,"picture-320.jpg");
  const r=await apiForm("PUT","/api/builds/"+b.id+"/picture",fd);
  if(!r.ok)throw (r.j.error||"Couldn't save the picture.");
  if(ME.pics&&typeof r.j.left==="number")ME.pics.left=r.j.left;
  await loadMyBuilds(); pcCancel(true); paintPic(); $("shPicChange").focus();
  picMsg(b.vis==="public"?"Picture saved. It shows in the builds list and when the link is shared.":"Picture saved. It shows when you make the build public.")}
 catch(e){picMsg(typeof e==="string"?e:"Couldn't save the picture.",true)}
 finally{btn.disabled=false; btn.textContent=label}};
{const _o=openShare; openShare=async function(){$("shPicSet").hidden=true; picMsg(""); pcCancel(true); await _o.apply(this,arguments); paintPic()}; $("shareBuild").onclick=openShare}
/* after a save the build exists, so the picture can be added: repaint once the save (however slow) has finished */
{const _m=$("shMake").onclick; $("shMake").onclick=async function(e){try{return await _m.call(this,e)}finally{paintPic()}}}
/* a shared build with its own picture shows it in the header */
{const _ol=openListed; openListed=async function(id){const ok=await _ol.apply(this,arguments);
  const B=VIEW&&VIEW.listed, has=!!(ok&&B&&B.img&&B.id===id); $("vbPic").hidden=!has; if(has)$("vbPicImg").src=picSrc(B,true); return ok}}

bindCards(); Promise.resolve(route()).finally(()=>document.documentElement.classList.remove("deep"));
/* a class card tapped while the build data was still loading (see the script after #front) */
if(window.__pick&&CLASSES[window.__pick]&&!$("front").hidden&&!document.body.classList.contains("viewing")){const c=window.__pick; window.__pick=null; showClassPage(c,true); window.scrollTo(0,0)}
window.__dbpBL={apiMode,api,apiForm,showClassPage,showMyPage,showProfile,showMod,showUser,openListed,ME};
})();
