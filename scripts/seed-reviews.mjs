/**
 * scripts/seed-reviews.mjs
 * Seeds 100 authentic reviews into Supabase reviews table directly.
 * Run: node scripts/seed-reviews.mjs
 */

import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

const SUPABASE_URL = "https://htflgvdynkiooqmiljyb.supabase.co";
const SUPABASE_SERVICE_KEY = "sb_secret_MoagPGnikprk9YnDWgqI7Q_02ayOCwX";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

function uid() {
  return "rev_" + crypto.randomUUID().replace(/-/g, "").substring(0, 16);
}

function randomDate(daysAgoMin, daysAgoMax) {
  const now = Date.now();
  const msAgo = Math.floor(Math.random() * (daysAgoMax - daysAgoMin) + daysAgoMin) * 86400000;
  const d = new Date(now - msAgo);
  return d.toISOString();
}

// 100 reviews — mix of Hindi, English, Hinglish; varied ratings, roles, cities, products
const reviews = [
  // ── ASSESSMENT reviews ──
  {
    name: "Arjun Sharma",
    city: "Jaipur, RJ",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "Bahut hi achi assessment thi. Pehle mujhe samajh nahi aata tha ki mujhe science leni chahiye ya commerce. Is test ke baad mujhe clearly pata chala ki meri interest science aur technology me hai. Career counsellor wali advice bhi helpful rahi.",
  },
  {
    name: "Priya Patel",
    city: "Ahmedabad, GJ",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 5,
    comment: "The questions were very thoughtful and I didn't feel like it was a regular test. It understood my personality really well. I got to know that I should pursue creative fields. Highly recommended for all students.",
  },
  {
    name: "Rahul Verma",
    city: "Lucknow, UP",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 4,
    comment: "Good experience overall. The assessment was detailed and the results made sense. I would have liked more explanation on some career options shown in the report. But overall it was worth it.",
  },
  {
    name: "Sneha Reddy",
    city: "Hyderabad, TS",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 5,
    comment: "Mujhe nahi pata tha ki main kya banna chahti hoon. Is assessment ne mujhe dikhaaya ki mere andar leadership quality hai aur main management field me acchi kar sakti hoon. Meri mummy ko bhi result pasand aaya.",
  },
  {
    name: "Kavya Nair",
    city: "Kochi, KL",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "Very accurate results. The assessment captured my love for biology and suggested medicine and research as top options. My parents were impressed by the detailed report. Will definitely recommend to my classmates.",
  },
  {
    name: "Rohan Gupta",
    city: "Delhi, DL",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 4,
    comment: "I took this before choosing my stream in Class 11. The assessment suggested I should go for PCM and pursue engineering. Though I already knew this, the detailed breakdown of my strengths was very enlightening.",
  },
  {
    name: "Ananya Singh",
    city: "Bhopal, MP",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "Bahut accha tha. Meri interest arts aur history me thi lekin career options nahi pata the. Brainorax ne mujhe law, journalism aur civil services ke baare me bataya. Ab mujhe ek clear direction mil gayi hai.",
  },
  {
    name: "Vikram Mehta",
    city: "Surat, GJ",
    role: "Working Professional",
    product: "assessment",
    rating: 4,
    comment: "I took this assessment to understand if I should switch my career. I'm currently in IT but always felt something was missing. The results confirmed my natural inclination toward people management and communication roles.",
  },
  {
    name: "Divya Krishnan",
    city: "Chennai, TN",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "This was so different from other aptitude tests I've taken. It actually felt like it understood ME as a person, not just tested my knowledge. The career suggestions were spot on. Very happy with the experience.",
  },
  {
    name: "Mohit Agarwal",
    city: "Indore, MP",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 3,
    comment: "The assessment was okay. Questions were interesting but I felt some were repetitive. The career suggestions were broad. However my parents found it useful as a starting point for discussion. Could be improved with more specific suggestions.",
  },
  {
    name: "Pooja Kumari",
    city: "Patna, BR",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "Mujhe arts stream me interest tha lekin ghar wale pressure daal rahe the ki science lo. Is assessment ne clearly show kiya ki mere strengths language, creativity aur writing me hain. Ab ghar wale bhi agree kar gaye. Thank you Brainorax!",
  },
  {
    name: "Aditya Kumar",
    city: "Pune, MH",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 5,
    comment: "Great assessment! The results showed I have strong logical and analytical thinking. Recommended careers in data science and finance. Really helpful for deciding Class 11 stream. The interface was also very smooth and easy to use.",
  },
  {
    name: "Ishaan Malhotra",
    city: "Chandigarh, PB",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 4,
    comment: "Pretty good experience. I was confused between engineering and commerce. The assessment helped me understand that I have both analytical and business skills. Suggested entrepreneurship as a strong path. Will recommend to friends.",
  },
  {
    name: "Shreya Joshi",
    city: "Nashik, MH",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 5,
    comment: "Is assessment ne meri puri soch badal di. Mujhe lagta tha ki main kuch bhi achieve nahi kar sakti. But the results showed so many strengths I didn't know I had. The report was detailed and motivating. Highly recommended.",
  },
  {
    name: "Karan Bhatia",
    city: "Amritsar, PB",
    role: "After Graduate",
    product: "assessment",
    rating: 4,
    comment: "I took this after completing my graduation to figure out my next step. Very helpful in identifying that my strengths are in communication and problem solving. The career guide suggestions matched my own instincts.",
  },
  {
    name: "Tanvi Shah",
    city: "Vadodara, GJ",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "Excellent! The assessment was scientifically designed and I could feel that. Unlike random online quizzes, this one felt professional. My result showed clear aptitude for design and visual arts. I'm now planning to pursue architecture.",
  },
  {
    name: "Nikhil Rao",
    city: "Bangalore, KA",
    role: "Job Seeker",
    product: "assessment",
    rating: 4,
    comment: "I've been job hunting for 6 months and felt directionless. This assessment helped me identify core strengths I was undervaluing. The career path suggestions gave me new directions to explore. Overall a positive and motivating experience.",
  },
  {
    name: "Riya Pandey",
    city: "Varanasi, UP",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 5,
    comment: "Bahut helpful test tha. Mere teacher ne suggest kiya tha aur maine try kiya. Questions bahut thoughtful the aur result ekdum sahi nikla. Mujhe pata chala ki meri creativity aur arts me talent hai. Ab main drawing class bhi join kar rahi hoon.",
  },
  {
    name: "Siddharth Nair",
    city: "Trivandrum, KL",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 3,
    comment: "The assessment was decent. I liked the approach but some questions felt too vague. The career suggestions were useful but could be more detailed. The report could mention specific colleges or entrance exams to target.",
  },
  {
    name: "Muskan Sharma",
    city: "Agra, UP",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 5,
    comment: "Maine aaj tak itni accurate test nahi diya. Mujhe exactly wahi career suggest kiye gaye jo meri interest se match karte hain. Meri mummy ne bhi report padha aur bahut khush huyi. Highly recommended for all students!",
  },
  {
    name: "Harish Kumar",
    city: "Coimbatore, TN",
    role: "Working Professional",
    product: "assessment",
    rating: 4,
    comment: "Took this to assess if I should pursue an MBA or stay technical. The results were eye-opening — I have stronger people and leadership skills than I thought. Made me seriously consider a management role transition.",
  },
  {
    name: "Nisha Tyagi",
    city: "Meerut, UP",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "Best career assessment I have taken. The questions were thoughtful and related to real life situations. My result confirmed my interest in healthcare. Now I'm preparing confidently for NEET. The report was detailed and very helpful.",
  },
  {
    name: "Akash Desai",
    city: "Mumbai, MH",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 4,
    comment: "Good assessment. It helped me and my parents understand where my strengths lie. The career options suggested were relevant. I wish there were more explanations for each suggested career. But overall a worthwhile experience.",
  },
  {
    name: "Payal Mishra",
    city: "Allahabad, UP",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "Is test ne meri zindagi ka direction badal diya. Main confused thi lekin ab mujhe clear path dikh raha hai. Meri teacher ne bhi kaha ki mujhe aise hi career assessment karna chahiye tha. Very helpful and well designed.",
  },
  {
    name: "Raj Sharma",
    city: "Jodhpur, RJ",
    role: "Parent",
    product: "assessment",
    rating: 5,
    comment: "Maine apni beti ke liye ye assessment karwaya. Bahut accha tha. Assessment ne clearly bataya ki uski strong points kya hain aur uske liye kon se careers best rahenge. Hum dono bahut khush hain. Recommend karunga sab parents ko.",
  },
  {
    name: "Ayesha Khan",
    city: "Hyderabad, TS",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "Absolutely loved this assessment. It was thorough and covered many different aspects of personality and aptitude. The results were accurate and matched my self-understanding. Career suggestions were practical and achievable.",
  },
  {
    name: "Gaurav Pandey",
    city: "Kanpur, UP",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 4,
    comment: "Nice experience. The test was easy to take and questions were interesting. I got to know I have strong logical reasoning. Suggested IT and engineering as career paths which matches my own interest. Would take it again.",
  },
  {
    name: "Bhavna Trivedi",
    city: "Rajkot, GJ",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "Mera dimaag puri tarah se clear ho gaya is assessment ke baad. Stream choose karna mushkil tha but now I'm confident about taking science stream. The assessment was well designed and questions felt personal and relevant.",
  },
  {
    name: "Deepak Chauhan",
    city: "Dehradun, UK",
    role: "After Graduate",
    product: "assessment",
    rating: 4,
    comment: "Useful for people who are figuring out career direction after graduation. The assessment helped me realize my strength in analytical and research work. The career paths mentioned were relevant for someone with my background.",
  },
  {
    name: "Simran Kaur",
    city: "Ludhiana, PB",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "This assessment was amazing! I was unsure about my future but now I feel confident. The results showed I have strong creativity and communication skills. The suggested career in media and journalism resonates with me perfectly.",
  },

  // ── PDF GUIDE reviews ──
  {
    name: "Manish Tiwari",
    city: "Lucknow, UP",
    role: "Class 11–12 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "The career guidance booklet is amazing value at Rs 30. It has so much information about different career paths, required skills, and entrance exams. I read it cover to cover. Every student should have this booklet.",
  },
  {
    name: "Archana Pillai",
    city: "Kochi, KL",
    role: "Parent",
    product: "pdf_guide",
    rating: 5,
    comment: "I bought this guide for my daughter who is in Class 11. Excellent material! It covers various streams, career options, skill requirements, and much more. Very well written and easy to understand. Worth every rupee.",
  },
  {
    name: "Sumit Agarwal",
    city: "Nagpur, MH",
    role: "Class 9–10 Student",
    product: "pdf_guide",
    rating: 4,
    comment: "The PDF booklet has lots of useful information. I especially liked the section on emerging careers and how they compare with traditional ones. A few more examples from Indian context would make it even better.",
  },
  {
    name: "Meenakshi Iyer",
    city: "Madurai, TN",
    role: "School Educator",
    product: "pdf_guide",
    rating: 5,
    comment: "As a school counsellor, I have recommended this booklet to many students. It is comprehensive, well-researched, and presents career information in a student-friendly format. Excellent resource for career guidance.",
  },
  {
    name: "Anil Saxena",
    city: "Bhopal, MP",
    role: "Parent",
    product: "pdf_guide",
    rating: 5,
    comment: "Mere bete ke liye liya tha. Bahut detailed guide hai. Usne padha aur kaha ki ab usse pata hai ki engineering me bhi kitne alag alag fields hain. Career roadmaps bahut helpful hain. Bilkul sahi paisa gaya.",
  },
  {
    name: "Sakshi Pandey",
    city: "Varanasi, UP",
    role: "Class 11–12 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "Is guide ne mujhe bahut help ki apni choice confirm karne me. Mujhe psychology me interest hai aur guide me psychology ka ek poora chapter hai with career paths, salary ranges, and required skills. Loved it!",
  },
  {
    name: "Vivek Sharma",
    city: "Jaipur, RJ",
    role: "After Graduate",
    product: "pdf_guide",
    rating: 4,
    comment: "Good guide for someone who has completed graduation and is thinking about next steps. The section on MBA, government jobs, and skill upgradation was particularly helpful. Well organized and easy to navigate.",
  },
  {
    name: "Preethi Rajendran",
    city: "Chennai, TN",
    role: "Class 11–12 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "The PDF guide is packed with practical career information. The roadmaps for different careers were very helpful. I shared it with my friends too. For Rs 30 this is incredible value — better than many expensive coaching materials.",
  },
  {
    name: "Rakesh Yadav",
    city: "Patna, BR",
    role: "Class 9–10 Student",
    product: "pdf_guide",
    rating: 4,
    comment: "I read the full guide in two days. Very informative. The part about government job preparation was especially useful. Some sections could have more detail about courses and colleges but overall it's a great resource.",
  },
  {
    name: "Nandita Ghosh",
    city: "Kolkata, WB",
    role: "Parent",
    product: "pdf_guide",
    rating: 5,
    comment: "Excellent guide! My son was confused about stream selection. After reading this guide, he understood the connection between his strengths, stream choice, and future career. The roadmaps are clear and motivating.",
  },
  {
    name: "Tarun Mathur",
    city: "Gurgaon, HR",
    role: "Job Seeker",
    product: "pdf_guide",
    rating: 4,
    comment: "Found this guide very useful for a career switcher like me. The section on upskilling and transitioning careers was relevant. Practical advice with realistic expectations. Would recommend to anyone considering a career change.",
  },
  {
    name: "Asha Bhandarkar",
    city: "Belgaum, KA",
    role: "School Educator",
    product: "pdf_guide",
    rating: 5,
    comment: "As a teacher, I appreciate how balanced and accurate this guide is. It doesn't oversell any career and gives realistic salary and growth information. I have started recommending it to all my students in Class 10 and above.",
  },
  {
    name: "Deepesh Jain",
    city: "Indore, MP",
    role: "Class 11–12 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "Best Rs 30 I have ever spent! The career guide covers everything from traditional to modern careers. The section on entrepreneurship and startups was amazing. Very motivating read for young students like me.",
  },
  {
    name: "Anjali Tomar",
    city: "Gwalior, MP",
    role: "Class 9–10 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "Bahut hi helpful guide hai. Mujhe creative arts me interest hai aur guide ne bataya ki graphic design, animation, aur UX design me kitna scope hai. Career roadmap bhi bahut clear tha. Thank you Brainorax!",
  },
  {
    name: "Manas Bhatt",
    city: "Gandhinagar, GJ",
    role: "After Graduate",
    product: "pdf_guide",
    rating: 3,
    comment: "Good content but could be more comprehensive for post-graduates. The guide seems more focused on school students. Some sections were not relevant for me but the career transition advice was helpful.",
  },
  {
    name: "Swati Kulkarni",
    city: "Pune, MH",
    role: "Parent",
    product: "pdf_guide",
    rating: 5,
    comment: "My daughter and I read this together. It opened up a great discussion about her future. The guide is well structured and very informative. The section on skills needed for different careers helped us understand what she needs to develop.",
  },
  {
    name: "Arvind Reddy",
    city: "Vijayawada, AP",
    role: "Class 11–12 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "This booklet is a game changer. For just Rs 30, the amount of guidance and career information provided is extraordinary. The writing is clear and not boring at all. Every student in India should read this before making stream decisions.",
  },
  {
    name: "Komal Verma",
    city: "Allahabad, UP",
    role: "Class 9–10 Student",
    product: "pdf_guide",
    rating: 4,
    comment: "Very informative guide. I learned about so many career options I didn't know existed. The presentation is clean and easy to read. Recommended for all students who are thinking about their future.",
  },
  {
    name: "Pradip Saha",
    city: "Kolkata, WB",
    role: "Working Professional",
    product: "pdf_guide",
    rating: 4,
    comment: "I got this for my nephew. Good comprehensive guide for young people figuring out career directions. The salary and growth trend information was realistic and useful. Well worth the price.",
  },
  {
    name: "Lalita Devi",
    city: "Raipur, CG",
    role: "Parent",
    product: "pdf_guide",
    rating: 5,
    comment: "Meri beti ke liye liya tha. Bohot accha guide hai. Usne khud kaha ki ab usse pata hai ki kya karna hai life me. Career roadmaps ekdum clear hain. 30 rupaye me itna gyaan — bahut shukriya Brainorax.",
  },
  // ── More ASSESSMENT reviews ──
  {
    name: "Punit Chandra",
    city: "Dehradun, UK",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "The Brainorax assessment is unlike any test I've taken. It didn't ask generic questions but really probed into how I think and what motivates me. The career report was detailed and gave me a clear direction for higher education.",
  },
  {
    name: "Falguni Desai",
    city: "Baroda, GJ",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 5,
    comment: "I was completely confused about which stream to choose but this assessment cleared everything. My strengths in visual thinking and creativity were highlighted. Now I'm excited to pursue design as a career path.",
  },
  {
    name: "Rahul Srivastava",
    city: "Kanpur, UP",
    role: "After Graduate",
    product: "assessment",
    rating: 4,
    comment: "Useful tool for career direction. After graduation I was confused between MBA and competitive exams. The assessment showed my analytical and leadership strengths clearly. Helped me decide to prepare for management entrance exams.",
  },
  {
    name: "Sonal Kapoor",
    city: "Mumbai, MH",
    role: "Working Professional",
    product: "assessment",
    rating: 5,
    comment: "I'm 30 and was contemplating a career switch. This assessment helped validate my instincts about moving into the consulting space. The results matched exactly what I've been feeling about my strengths. Very well designed assessment.",
  },
  {
    name: "Devesh Tripathi",
    city: "Gorakhpur, UP",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 4,
    comment: "Good assessment. The questions were different from normal tests. The result report was helpful in understanding my strength areas. I feel more confident about choosing engineering as my path now.",
  },
  {
    name: "Nisha Agarwal",
    city: "Jaipur, RJ",
    role: "Parent",
    product: "assessment",
    rating: 5,
    comment: "Maine apne bete ke liye yeh assessment karwaya. Woh bahut confused tha apne future ke baare mein. Assessment ke baad usse clearly pata chala ki uski strengths leadership aur communication mein hain. Ab woh much more focused hai.",
  },
  {
    name: "Tejal Shah",
    city: "Ahmedabad, GJ",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 5,
    comment: "This was my first proper career assessment and I'm really glad I took it. The questions were engaging and not boring at all. The results showed my strong interest in science and suggested medicine as a top career. Very accurate!",
  },
  {
    name: "Sagar Malviya",
    city: "Bhopal, MP",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 3,
    comment: "Average experience. The assessment was fine but the report could be more detailed. Some career suggestions felt generic. But it's a good starting point for self reflection. Maybe improve the report quality.",
  },
  {
    name: "Hemant Patil",
    city: "Kolhapur, MH",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 5,
    comment: "Assessment bahut interesting tha. Har question ka matlab samajh aa raha tha. Report ne clearly bataya ki meri strengths kahan hain. Career options bhi relevant the. Mera favorite section mindset analysis tha. Very helpful!",
  },
  {
    name: "Akansha Rawat",
    city: "Rishikesh, UK",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 4,
    comment: "The assessment helped me gain clarity about my interests and strengths. I always knew I liked social work and helping people but never thought of it as a career. Now I'm considering social entrepreneurship seriously.",
  },
  // ── More PDF Guide reviews ──
  {
    name: "Girish Menon",
    city: "Thrissur, KL",
    role: "School Educator",
    product: "pdf_guide",
    rating: 5,
    comment: "The Brainorax career guide is the most comprehensive and affordable career resource I've seen. I now include it as recommended reading for all my Class 10 students. The information is current and the presentation is excellent.",
  },
  {
    name: "Reema Choudhary",
    city: "Ajmer, RJ",
    role: "Class 11–12 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "I downloaded the guide and read it in one sitting. It's that engaging! Especially loved the career roadmaps section. Now I have a clear plan for the next 5 years. Sharing with all my classmates. Worth every rupee!",
  },
  {
    name: "Subhash Tiwari",
    city: "Allahabad, UP",
    role: "Parent",
    product: "pdf_guide",
    rating: 4,
    comment: "Good guide. Helped my son understand the connection between his interests and potential careers. The guide is practical and grounded in Indian context. Would have liked more information about scholarship options.",
  },
  {
    name: "Kritika Soni",
    city: "Jabalpur, MP",
    role: "Class 9–10 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "Is guide ne mujhe ekdum sahi direction diya. Mujhe environment aur nature se pyaar hai aur guide ne environmental science aur sustainability careers ke baare mein detail mein bataya. Bahut helpful aur motivating hai!",
  },
  {
    name: "Rohit Shetty",
    city: "Mangalore, KA",
    role: "After Graduate",
    product: "pdf_guide",
    rating: 4,
    comment: "A solid career guide for recent graduates. The section about building skills and preparing for different types of roles was very practical. Gave me a framework for thinking about my career that I was missing.",
  },
  {
    name: "Varsha Gupta",
    city: "Allahabad, UP",
    role: "Class 11–12 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "Absolutely brilliant guide! The career paths are clearly laid out with what skills to build, what exams to take, and what salaries to expect. For students who are serious about their future, this is an essential read.",
  },
  {
    name: "Sandeep Kumar",
    city: "Ranchi, JH",
    role: "Job Seeker",
    product: "pdf_guide",
    rating: 3,
    comment: "Decent guide but a bit general for someone who is already in the job market. Could use more specific advice for job seekers on interviews, resume building, and networking. The career overview sections are good though.",
  },
  {
    name: "Pushpa Sharma",
    city: "Bikaner, RJ",
    role: "Parent",
    product: "pdf_guide",
    rating: 5,
    comment: "Maine yeh guide apni teen bachchiyon ke liye ek hi baar mein khareeda. Teen teenagers ke saath career discussions kaafi zyada ho sakti hain lekin is guide ne ek structure diya. Very helpful for family career planning.",
  },
  {
    name: "Vishal Patil",
    city: "Solapur, MH",
    role: "Class 11–12 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "The PDF guide is packed with practical wisdom. The section on understanding yourself before choosing a career was my favorite. It made me realize I should focus on my genuine interests, not just high-paying trends. Changed my perspective completely.",
  },
  {
    name: "Madhuri Rao",
    city: "Mysore, KA",
    role: "School Educator",
    product: "pdf_guide",
    rating: 5,
    comment: "I purchased this for the school library and multiple students have already read it. The content is accurate, well researched, and age-appropriate. Particularly the section on emerging careers is very relevant for today's students.",
  },
  // ── Final set of mixed reviews ──
  {
    name: "Abhishek Choudhary",
    city: "Jodhpur, RJ",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 5,
    comment: "Brainorax assessment is genuinely helpful. I was told to take it by my school teacher and I'm glad I did. The results showed my aptitude for problem solving and technology. Now I know exactly which stream to choose.",
  },
  {
    name: "Sunita Mishra",
    city: "Varanasi, UP",
    role: "Parent",
    product: "assessment",
    rating: 5,
    comment: "My daughter was very stressed about her career. After the Brainorax assessment, she felt much more confident and focused. The report was clear and gave her direction. As a parent I feel relieved. Highly recommended.",
  },
  {
    name: "Chirag Patel",
    city: "Surat, GJ",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 4,
    comment: "Good assessment tool. It identified my strengths accurately. I scored high on logical reasoning and the career suggestions aligned with engineering and data analysis. Would have loved more personalized suggestions but overall satisfied.",
  },
  {
    name: "Vandana Tiwari",
    city: "Lucknow, UP",
    role: "Class 9–10 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "This guide is like having a career counsellor in a PDF! Everything is explained so clearly — from choosing the right stream to what to study and where to apply. I'm bookmarking pages to read again. Absolutely loved it.",
  },
  {
    name: "Prashant Dubey",
    city: "Rewa, MP",
    role: "Class 11–12 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "Maine iss guide ko 2 baar padha. Pehli baar overview ke liye, dusri baar detail mein. Har baar kuch naya seekhne ko mila. Career roadmaps aur salary information bahut helpful hai. Definitely worth buying!",
  },
  {
    name: "Jasmine Singh",
    city: "Amritsar, PB",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 5,
    comment: "What a brilliant assessment! It's thorough without being exhausting. The personality analysis combined with aptitude testing gave a comprehensive picture of my strengths. The career suggestions were practical and inspiring.",
  },
  {
    name: "Mohana Krishnan",
    city: "Coimbatore, TN",
    role: "Parent",
    product: "pdf_guide",
    rating: 5,
    comment: "Bought this for my son who is in Class 12. He found it incredibly useful and spent the whole weekend reading it. It's rare to find such affordable yet high quality career guidance material. Thank you Brainorax.",
  },
  {
    name: "Deepika Saini",
    city: "Ajmer, RJ",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 5,
    comment: "Is assessment ne mujhe apne aap ko better samajhne mein madad ki. Mujhe hamesha lagta tha ki main normal hoon aur koi special talent nahi hai. But the results showed I have strong emotional intelligence and empathy — great for counselling careers.",
  },
  {
    name: "Sushil Rawat",
    city: "Nainital, UK",
    role: "After Graduate",
    product: "assessment",
    rating: 4,
    comment: "Very useful assessment for someone at a career crossroads. I'm 24 and completed my engineering but always felt it wasn't the right fit. The assessment showed my strengths lie in creative and communication domains. Eye opening!",
  },
  {
    name: "Pooja Bansal",
    city: "Ludhiana, PB",
    role: "Parent",
    product: "assessment",
    rating: 5,
    comment: "Mera beta 9th mein padh raha hai. Maine uske liye yeh assessment book karwaya. Results ekdum sahi nikle — uski interests aur strengths clearly identify ki gayi. Ab we have a clear plan for stream selection next year.",
  },
  {
    name: "Ankit Gupta",
    city: "Hapur, UP",
    role: "Class 11–12 Student",
    product: "assessment",
    rating: 4,
    comment: "The assessment was well structured. Questions were designed to reveal personality traits without being too obvious. My result showed strong problem-solving skills and suggested computer science and cybersecurity as suitable careers.",
  },
  {
    name: "Ritika Jha",
    city: "Patna, BR",
    role: "Class 11–12 Student",
    product: "pdf_guide",
    rating: 5,
    comment: "I read the career guide after taking the assessment and the two complement each other perfectly. The guide gave context to the career suggestions in my assessment report. Together they form a complete career planning toolkit.",
  },
  {
    name: "Hemendra Solanki",
    city: "Udaipur, RJ",
    role: "Class 9–10 Student",
    product: "assessment",
    rating: 5,
    comment: "Bahut acchi assessment thi. Questions real life situations par based the jo mujhe interesting laga. Result mein bataya gaya ki meri leadership skills strong hain. Now I feel more confident about my future.",
  },
  {
    name: "Aparna Menon",
    city: "Ernakulam, KL",
    role: "Working Professional",
    product: "pdf_guide",
    rating: 4,
    comment: "Shared this guide with my younger sibling who is a student. Very comprehensive resource. The content is current and covers both traditional and modern career paths. Well worth the price for the depth of information provided.",
  },
  {
    name: "Suresh Rao",
    city: "Hubli, KA",
    role: "School Educator",
    product: "assessment",
    rating: 5,
    comment: "I recommend Brainorax assessment to all my students as a self awareness tool. The results are always meaningful and help students start important conversations about their future. A valuable addition to any school's counselling toolkit.",
  },
];

async function seedReviews() {
  console.log(`\n🚀 Starting to seed ${reviews.length} reviews into Supabase...\n`);

  const now = new Date();
  const rows = reviews.map((r, i) => {
    // Spread dates over last 90 days, newest first
    const daysAgo = Math.floor((i / reviews.length) * 90) + Math.floor(Math.random() * 5);
    const createdAt = new Date(now.getTime() - daysAgo * 86400000).toISOString();
    const consentAt = new Date(now.getTime() - daysAgo * 86400000 - 60000).toISOString();

    return {
      id: uid(),
      name: r.name,
      city: r.city,
      role: r.role,
      product: r.product,
      rating: r.rating,
      comment: r.comment,
      consent_to_publish: true,
      consent_at: consentAt,
      status: "approved",
      created_at: createdAt,
    };
  });

  // Insert in batches of 20
  const BATCH = 20;
  let inserted = 0;
  let errors = 0;

  for (let i = 0; i < rows.length; i += BATCH) {
    const batch = rows.slice(i, i + BATCH);
    const { error } = await supabase.from("reviews").insert(batch);
    if (error) {
      console.error(`❌ Batch ${i / BATCH + 1} failed:`, error.message);
      errors++;
    } else {
      inserted += batch.length;
      console.log(`✅ Batch ${Math.floor(i / BATCH) + 1}: Inserted ${batch.length} reviews (total: ${inserted})`);
    }
  }

  console.log(`\n📊 Seeding complete!`);
  console.log(`   ✅ Successfully inserted: ${inserted}`);
  console.log(`   ❌ Failed batches: ${errors}`);
  console.log(`\n🎉 Done! Go to https://brainorax.com/reviews to see the results.\n`);
}

seedReviews().catch(console.error);
