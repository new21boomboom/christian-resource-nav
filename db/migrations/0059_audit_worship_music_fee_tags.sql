-- Refresh only the fee tags for the reviewed worship music resources.

DELETE FROM site_tags WHERE tag_id IN (20, 21, 22, 23) AND site_id IN (SELECT id FROM sites WHERE slug IN ('stream-of-praise', 'heavenly-melody', 'hymnary', 'getty-music', 'sovereign-grace-music', 'new-heart-music', 'aizanmei', 'praise-as-one', 'zanmei-ipraise', 'qingqingting-gospel-music', 'h-music', 'xueshengshi', 'meige', 'godgepu', 'praisecharts', 'resound-worship', 'worshipcommons'));

WITH fees(slug, tag_id) AS (VALUES ('stream-of-praise', 21), ('heavenly-melody', 23), ('hymnary', 21), ('getty-music', 21), ('sovereign-grace-music', 21), ('new-heart-music', 21), ('aizanmei', 23), ('praise-as-one', 23), ('zanmei-ipraise', 20), ('qingqingting-gospel-music', 20), ('h-music', 23), ('xueshengshi', 20), ('meige', 20), ('godgepu', 20), ('praisecharts', 21), ('resound-worship', 21), ('worshipcommons', 20))
INSERT INTO site_tags (site_id, tag_id) SELECT s.id, t.id FROM fees f JOIN sites s ON s.slug = f.slug JOIN tags t ON t.id = f.tag_id;

UPDATE sites SET description = '赞美之泉官方站点可浏览其华语敬拜作品、专辑、音乐事工与活动。配套应用的下载入口来自事工官网。

[赞美之泉儿童事工](https://children.sop.org/svca)，可查看儿童敬拜诗歌、专辑和活动。可观看公开的诗歌视频；歌谱、部分单曲和伴唱音轨在商城销售。' WHERE slug = 'stream-of-praise';

UPDATE site_translations SET description = '讚美之泉官方站點可瀏覽其華語敬拜作品、專輯、音樂事工與活動。配套應用的下載入口來自事工官網。

[讚美之泉兒童事工](https://children.sop.org/svca)，可檢視兒童敬拜詩歌、專輯和活動。可觀看公開的詩歌影片；歌譜、部分單曲和伴唱音軌在商城銷售。' WHERE slug = 'stream-of-praise' AND locale = 'zh-Hant';

UPDATE site_translations SET description = 'Browse worship songs, recordings, albums, and ministry resources, including [Stream of Praise Children’s Ministry](https://children.sop.org/svca). Public song videos are available to watch; the store sells sheet music, selected tracks, and accompaniment recordings.' WHERE slug = 'stream-of-praise' AND locale = 'en';

UPDATE sites SET description = 'Hymnary 整理不同版本的诗歌集、歌词和曲调资料，可据此追查一首诗歌的来源和收录版本。可免费检索圣诗，部分条目提供 PDF 乐谱或音频；可换调的 FlexScore 乐谱和 Hymnary Pro 订阅收费。' WHERE slug = 'hymnary';

UPDATE site_translations SET description = 'Hymnary 整理不同版本的詩歌集、歌詞和曲調資料，可據此追查一首詩歌的來源和收錄版本。可免費檢索聖詩，部分條目提供 PDF 樂譜或音訊；可換調的 FlexScore 樂譜和 Hymnary Pro 訂閱收費。' WHERE slug = 'hymnary' AND locale = 'zh-Hant';

UPDATE site_translations SET description = 'Hymnary brings together hymn texts, tunes, and editions of hymnals. Use it to trace a song’s origin and publication history. The hymn index is free to search and some entries include PDF scores or audio. Transposable FlexScores and Hymnary Pro subscriptions are paid.' WHERE slug = 'hymnary' AND locale = 'en';

UPDATE sites SET description = '在官网浏览 Getty Music 的歌曲、录音和活动。部分作品另有乐谱与教会敬拜素材。可观看官方公开的圣诗视频，乐谱和专辑可在商城购买。' WHERE slug = 'getty-music';

UPDATE site_translations SET description = '在官網瀏覽 Getty Music 的歌曲、錄音和活動。部分作品另有樂譜與教會敬拜素材。可觀看官方公開的聖詩影片，樂譜和專輯可在商城購買。' WHERE slug = 'getty-music' AND locale = 'zh-Hant';

UPDATE site_translations SET description = 'Explore Getty Music’s songs, recordings, and events. Sheet music and church worship materials accompany selected works. Public hymn videos are available to watch, and sheet music and albums can be purchased from the store.' WHERE slug = 'getty-music' AND locale = 'en';

UPDATE sites SET description = 'Sovereign Grace Music 汇集其创作的敬拜诗歌。歌曲页可用于查阅歌词、录音和可获得的谱例。官网歌曲页的乐谱可免费下载，部分录音可另行购买。' WHERE slug = 'sovereign-grace-music';

UPDATE site_translations SET description = 'Sovereign Grace Music 彙集其創作的敬拜詩歌。歌曲頁可用於查閱歌詞、錄音和可獲得的譜例。官網歌曲頁的樂譜可免費下載，部分錄音可另行購買。' WHERE slug = 'sovereign-grace-music' AND locale = 'zh-Hant';

UPDATE site_translations SET description = 'Browse original worship songs, with lyrics, recordings, and sheet music where available. Sheet music is free to download from song pages, and some recordings are available to purchase.' WHERE slug = 'sovereign-grace-music' AND locale = 'en';

UPDATE sites SET description = '官网提供专辑、音乐视频和串流平台入口，也设有敬拜相关的培训及资料栏目。网站提供可下载的歌词投影资料，也出售诗歌本和专辑。' WHERE slug = 'new-heart-music';

UPDATE site_translations SET description = '官網提供專輯、音樂影片和串流平臺入口，也設有敬拜相關的培訓及資料欄目。網站提供可下載的歌詞投影資料，也出售詩歌本和專輯。' WHERE slug = 'new-heart-music' AND locale = 'zh-Hant';

UPDATE site_translations SET description = 'Browse albums, music videos, streaming links, and training resources for worship. Downloadable lyric slides are available, and the ministry sells songbooks and albums.' WHERE slug = 'new-heart-music' AND locale = 'en';

UPDATE sites SET description = 'PraiseCharts 是由 Ryan Dahl 创立的加拿大敬拜音乐出版平台，面向教会敬拜团队、诗班和乐手。可按曲目查找[和弦谱](https://www.praisecharts.com/products/chord-charts)、[主旋律谱](https://www.praisecharts.com/products/lead-sheets)、[乐团配器](https://www.praisecharts.com/products/orchestrations)及[多轨伴奏](https://www.praisecharts.com/products/multi-tracks)。乐谱及音轨可按需购买。官网另有[免费乐谱精选](https://www.praisecharts.com/song-lists/download-free-christian-sheet-music)，可下载部分和弦谱、主旋律谱和钢琴人声谱。' WHERE slug = 'praisecharts';

UPDATE site_translations SET description = 'PraiseCharts 是由 Ryan Dahl 創立的加拿大敬拜音樂出版平台，面向教會敬拜團隊、詩班和樂手。可按曲目查找[和弦譜](https://www.praisecharts.com/products/chord-charts)、[主旋律譜](https://www.praisecharts.com/products/lead-sheets)、[樂團配器](https://www.praisecharts.com/products/orchestrations)及[多軌伴奏](https://www.praisecharts.com/products/multi-tracks)。樂譜及音軌可按需購買。官網另有[免費樂譜精選](https://www.praisecharts.com/song-lists/download-free-christian-sheet-music)，可下載部分和弦譜、主旋律譜和鋼琴人聲譜。' WHERE slug = 'praisecharts' AND locale = 'zh-Hant';

UPDATE site_translations SET description = 'Founded by Ryan Dahl, this Canadian worship music publisher serves church worship teams, choirs, and musicians. Search for a song to find [chord charts](https://www.praisecharts.com/products/chord-charts), [lead sheets](https://www.praisecharts.com/products/lead-sheets), [orchestrations](https://www.praisecharts.com/products/orchestrations), and [multitracks](https://www.praisecharts.com/products/multi-tracks) available for purchase. The [free sheet music collection](https://www.praisecharts.com/song-lists/download-free-christian-sheet-music) offers selected chord charts, lead sheets, and piano-vocal scores at no cost.' WHERE slug = 'praisecharts' AND locale = 'en';

UPDATE catalog_cache_revision SET revision = revision + 1 WHERE id = 1;
