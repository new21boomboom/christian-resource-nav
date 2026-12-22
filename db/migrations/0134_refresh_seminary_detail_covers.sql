-- https://ptsem.edu/academics/programs-courses/?search=&level=Doctoral+Degree&level=Master%27s+Degree
UPDATE sites
SET image_path = '/site-images/princeton-theological-seminary-cover-39f8d41f91d4.webp', image_paths = json_array('/site-images/princeton-theological-seminary-cover-39f8d41f91d4.webp')
WHERE slug = 'princeton-theological-seminary' AND image_path = '/site-images/princeton-theological-seminary.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.abs.edu/teaching-and-research/%E9%96%8B%E8%BE%A6%E8%AA%B2%E7%A8%8B/
UPDATE sites
SET image_path = '/site-images/alliance-bible-seminary-cover-579d4ed574df.webp', image_paths = json_array('/site-images/alliance-bible-seminary-cover-579d4ed574df.webp')
WHERE slug = 'alliance-bible-seminary' AND image_path = '/site-images/alliance-bible-seminary.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.theology.ox.ac.uk/undergraduate-study
UPDATE sites
SET image_path = '/site-images/oxford-theology-cover-4d799ae261c1.webp', image_paths = json_array('/site-images/oxford-theology-cover-4d799ae261c1.webp')
WHERE slug = 'oxford-theology' AND image_path = '/site-images/oxford-theology.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.divinity.cam.ac.uk/
UPDATE sites
SET image_path = '/site-images/cambridge-divinity-cover-c264d434428b.webp', image_paths = json_array('/site-images/cambridge-divinity-cover-c264d434428b.webp')
WHERE slug = 'cambridge-divinity' AND image_path = '/site-images/cambridge-divinity.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://dur.ac.uk/departments/academic/theology-religion/
UPDATE sites
SET image_path = '/site-images/durham-theology-cover-07dd2fb6a339.webp', image_paths = json_array('/site-images/durham-theology-cover-07dd2fb6a339.webp')
WHERE slug = 'durham-theology' AND image_path = '/site-images/durham-theology.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.harvard.edu/programs/divinity/
UPDATE sites
SET image_path = '/site-images/harvard-divinity-school-cover-295600df98bd.webp', image_paths = json_array('/site-images/harvard-divinity-school-cover-295600df98bd.webp')
WHERE slug = 'harvard-divinity-school' AND image_path = '/site-images/harvard-divinity-school.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://divinity.yale.edu/
UPDATE sites
SET image_path = '/site-images/yale-divinity-school-cover-fcb8b81bab50.webp', image_paths = json_array('/site-images/yale-divinity-school-cover-fcb8b81bab50.webp')
WHERE slug = 'yale-divinity-school' AND image_path = '/site-images/yale-divinity-school.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://divinity.duke.edu/
UPDATE sites
SET image_path = '/site-images/duke-divinity-school-cover-84d6b5bdaa25.webp', image_paths = json_array('/site-images/duke-divinity-school-cover-84d6b5bdaa25.webp')
WHERE slug = 'duke-divinity-school' AND image_path = '/site-images/duke-divinity-school.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://divinity.uchicago.edu/
UPDATE sites
SET image_path = '/site-images/uchicago-divinity-school-cover-253d33d234b0.webp', image_paths = json_array('/site-images/uchicago-divinity-school-cover-253d33d234b0.webp')
WHERE slug = 'uchicago-divinity-school' AND image_path = '/site-images/uchicago-divinity-school.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://theo.kuleuven.be/en/programmes
UPDATE sites
SET image_path = '/site-images/ku-leuven-theology-cover-f0491cf99f5f.webp', image_paths = json_array('/site-images/ku-leuven-theology-cover-f0491cf99f5f.webp')
WHERE slug = 'ku-leuven-theology' AND image_path = '/site-images/ku-leuven-theology.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.theologie.uni-heidelberg.de/en
UPDATE sites
SET image_path = '/site-images/heidelberg-theology-cover-94052ad50b84.webp', image_paths = json_array('/site-images/heidelberg-theology-cover-94052ad50b84.webp')
WHERE slug = 'heidelberg-theology' AND image_path = '/site-images/heidelberg-theology.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.tst.edu/
UPDATE sites
SET image_path = '/site-images/toronto-school-of-theology-cover-b28a8d5da1d2.webp', image_paths = json_array('/site-images/toronto-school-of-theology-cover-b28a8d5da1d2.webp')
WHERE slug = 'toronto-school-of-theology' AND image_path = '/site-images/toronto-school-of-theology.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.theology.cuhk.edu.hk/tc/programmes/mdiv
UPDATE sites
SET image_path = '/site-images/cuhk-chung-chi-divinity-school-cover-634232d4a5d9.webp', image_paths = json_array('/site-images/cuhk-chung-chi-divinity-school-cover-634232d4a5d9.webp')
WHERE slug = 'cuhk-chung-chi-divinity-school' AND image_path = '/site-images/cuhk-chung-chi-divinity-school.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://yis.yonsei.ac.kr/theology/index.do
UPDATE sites
SET image_path = '/site-images/yonsei-college-of-theology-cover-b950d97187fe.webp', image_paths = json_array('/site-images/yonsei-college-of-theology-cover-b950d97187fe.webp')
WHERE slug = 'yonsei-college-of-theology' AND image_path = '/site-images/yonsei-college-of-theology.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.wscal.edu/
UPDATE sites
SET image_path = '/site-images/westminster-seminary-california-cover-d138ef1e0f7c.webp', image_paths = json_array('/site-images/westminster-seminary-california-cover-d138ef1e0f7c.webp')
WHERE slug = 'westminster-seminary-california' AND image_path = '/site-images/westminster-seminary-california.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://timotai.org/online_course_description/
UPDATE sites
SET image_path = '/site-images/timothy-training-international-cover-699c4e2467b9.webp', image_paths = json_array('/site-images/timothy-training-international-cover-699c4e2467b9.webp')
WHERE slug = 'timothy-training-international' AND image_path = '/site-images/timothy-training-international.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.bshk.edu.hk/about/history/
UPDATE sites
SET image_path = '/site-images/bible-seminary-of-hong-kong-cover-0a32fc10a5b0.webp', image_paths = json_array('/site-images/bible-seminary-of-hong-kong-cover-0a32fc10a5b0.webp')
WHERE slug = 'bible-seminary-of-hong-kong' AND image_path = '/site-images/bible-seminary-of-hong-kong.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.bethelhk.org/
UPDATE sites
SET image_path = '/site-images/bethel-bible-seminary-hong-kong-cover-21972ee025c4.webp', image_paths = json_array('/site-images/bethel-bible-seminary-hong-kong-cover-21972ee025c4.webp')
WHERE slug = 'bethel-bible-seminary-hong-kong' AND image_path = '/site-images/bethel-bible-seminary-hong-kong.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.hkbts.edu.hk/maincampus/
UPDATE sites
SET image_path = '/site-images/hong-kong-baptist-theological-seminary-cover-20d39e37c88b.webp', image_paths = json_array('/site-images/hong-kong-baptist-theological-seminary-cover-20d39e37c88b.webp')
WHERE slug = 'hong-kong-baptist-theological-seminary' AND image_path = '/site-images/hong-kong-baptist-theological-seminary.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://ccstt.ca/%E2%80%8B%E8%AA%B2%E7%A8%8B%E6%A6%82%E8%A6%A7.html
UPDATE sites
SET image_path = '/site-images/canadian-chinese-school-of-theology-toronto-cover-2819a989b1e2.webp', image_paths = json_array('/site-images/canadian-chinese-school-of-theology-toronto-cover-2819a989b1e2.webp')
WHERE slug = 'canadian-chinese-school-of-theology-toronto' AND image_path = '/site-images/canadian-chinese-school-of-theology-toronto.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.mbts.org.my/zh/online/elearning
UPDATE sites
SET image_path = '/site-images/malaysia-baptist-theological-seminary-cover-7980348f0982.webp', image_paths = json_array('/site-images/malaysia-baptist-theological-seminary-cover-7980348f0982.webp')
WHERE slug = 'malaysia-baptist-theological-seminary' AND image_path = '/site-images/malaysia-baptist-theological-seminary.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://wycliffecollege.ca/index.php/programs-courses
UPDATE sites
SET image_path = '/site-images/wycliffe-college-cover-2149a3b22359.webp', image_paths = json_array('/site-images/wycliffe-college-cover-2149a3b22359.webp')
WHERE slug = 'wycliffe-college' AND image_path = '/site-images/wycliffe-college.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://candler.emory.edu/academic-programs/
UPDATE sites
SET image_path = '/site-images/emory-candler-school-of-theology-cover-c161e916786c.webp', image_paths = json_array('/site-images/emory-candler-school-of-theology-cover-c161e916786c.webp')
WHERE slug = 'emory-candler-school-of-theology' AND image_path = '/site-images/emory-candler-school-of-theology.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://www.st-andrews.ac.uk/divinity/
UPDATE sites
SET image_path = '/site-images/st-andrews-school-of-divinity-cover-5881d153b8cc.webp', image_paths = json_array('/site-images/st-andrews-school-of-divinity-cover-5881d153b8cc.webp')
WHERE slug = 'st-andrews-school-of-divinity' AND image_path = '/site-images/st-andrews-school-of-divinity.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://divinity.vanderbilt.edu/
UPDATE sites
SET image_path = '/site-images/vanderbilt-divinity-school-cover-46443d6eff5a.webp', image_paths = json_array('/site-images/vanderbilt-divinity-school-cover-46443d6eff5a.webp')
WHERE slug = 'vanderbilt-divinity-school' AND image_path = '/site-images/vanderbilt-divinity-school.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));

-- https://utsnyc.edu/academics/degrees/
UPDATE sites
SET image_path = '/site-images/union-theological-seminary-new-york-cover-76299a02fb0c.webp', image_paths = json_array('/site-images/union-theological-seminary-new-york-cover-76299a02fb0c.webp')
WHERE slug = 'union-theological-seminary-new-york' AND image_path = '/site-images/union-theological-seminary-new-york.webp'
  AND (image_paths = '[]' OR (json_array_length(image_paths) = 1 AND json_extract(image_paths, '$[0]') = image_path));
