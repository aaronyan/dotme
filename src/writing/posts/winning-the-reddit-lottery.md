---
title: Winning the Reddit Lottery
date: 2015-07-08T11:59:24
slug: winning-the-reddit-lottery
original_url: https://aarontheintern.wpcomstaging.com/2015/07/08/winning-the-reddit-lottery/
categories: [Uncategorized]
tags: []
section: Data
dek: Which number should you pick in a Reddit giveaway? I mined every comment to find the best one.
---

![A grid of discounted Steam games, including Skyrim, Far Cry 3 and XCOM, each tagged with its sale percentage](images/the-steam-summer-sale1.jpg){width=854 height=480}
^^ The 2015 Steam Summer Sale <sup>1</sup>

Reddit loves the [Steam Summer Sale](http://store.steampowered.com/news/17207/). Games drop to 90% off, bundles are purchased for a couple of dollars, and the /r/steam and /r/pcmasterrace subreddits are populated with helpful game reviews and sales questions. This year, I stumbled upon a $50 Steam gift card [giveaway](https://www.reddit.com/r/pcmasterrace/comments/39azbc/second_50_steam_card_giveaway/). To enter, participants needed to type a number between 1 and 50,000 in the comments, and the closest entry won!

This got me thinking… If I assumed I was the last person to vote, **what number should I choose** to increase my chances of winning? What were the chances of winning if I selected a number at random? Let’s make the following assumptions:

- We have all submissions (4,500) and their respective numbers
- Submissions may repeat numbers
- The person(s) with the closest number(s) will each receive $50
- We will be the last person to select a number
- We can only vote once

I went ahead and compiled the data from the Reddit APIs, parsed the comments, cleaned up the values, and created a visualization of the submission frequency.

![Histogram of submitted numbers from 0 to 50,000, with tall labelled spikes at 1,337, 12,345, 33,333 and 42,069](images/number_count_labels1.png){width=1035 height=540}
^^ Frequency of submitted numbers (bin size = 100)

Using a couple of Python scripts, I was able to find the number with the highest chance of winning. Check out the *Procedure* section if you’re interested in the data mining, parsing, calculation, or visualization methodology.

Let’s jump straight to the conclusions and results!

## Conclusions

- The best number **10,907** will increase the win percent by 7x when compared to random selection
- The number 42,069 was strangely popular. Ranked 4th most popular number with 20 submissions! (420 = dank goodness, 69 = sexy time)
- People prefer smaller numbers (more familiar, tangible)
- People prefer numbers with patterns (12,345 and 33,333)

## Results

| Number | Chances | Win % |
| :-: | :-: | :-: |
| 10,907 | 149 | 0.298% |
| 40,759 | 137 | 0.274% |
| 49,256 | 131 | 0.262% |
| 40,538 | 129 | 0.258% |
^^ Numbers with highest win percent

- Best number win probability: 0.298% (1 in 336 people)
- Random selection win probability: 0.04% (1 in 2,500 people)

The number 10,907 has 149 chances to win. This means there are 148 other numbers that are closer to 10,907 than any other submission. If one of these 148 numbers were drawn, the user(s) who selected 10,907 would win the giveaway. It’s amazing that selecting the number 10,907 would increase our win percent by 7x compared to selecting a number at random.

Note that the random selection win percent is higher than the win percent of selecting 1 in 4,500 submissions (0.022%). This is because multiple people can win, submissions may repeat numbers, and submissions tend to cluster together.

| Number | Frequency |
| :-: | :-: |
| 33,333 | 28 |
| 42 | 20 |
| 42,069 | 20 |
| 64 | 18 |
| 12,345 | 18 |
^^ The most popular submissions

It’s always fun to see the most popular numbers and their patterns:

- Repeating numbers (33,333)
- Pop culture references (420, 69, 1337)
- Lucky numbers (1, 7, 13, 64)

## Intermission

I was quite surprised the largest “gap” we found in the data was only 149 numbers wide. Reddit did quite a good job covering all 50,000 numbers!

The following section gets quite messy in the coding details. Feel free to peruse at your leisure! I’ve added code snippets and comments to help those interested in reusing. This coding adventure took the data through five stages: extract, parse, clean, calculate, and visualize.

## Procedure

### 1. Extract data from Reddit API

Let’s connect to the Reddit APIs and mine the comment section! I decided to use Praw, a Reddit API Python wrapper, for its ability to flatten comments into iterable lists. Enter in your Reddit username, password, and the [giveaway](https://www.reddit.com/r/pcmasterrace/comments/39azbc/second_50_steam_card_giveaway/)‘s URL site_id (39azbc). Run the Python script and all of the thread’s comments will be saved in a csv on your local machine!

```python
import praw, re, pandas as pd, numpy as np

pd.set_option(‘display.width’, 10000)

username = ”
password = ”
filename = ‘reddit_comments3.txt’
site_id = ’39azbc’

def pull_comments(site_id):
	# Connect to Reddit API and initialize settings
	r = praw.Reddit(‘http://www.reddit.com/&#8217;)
	r.login(username, password)
	submission = r.get_submission(submission_id=site_id)
	submission.replace_more_comments(limit=None, threshold=0)
	flat_comments = praw.helpers.flatten_tree(submission.comments)

	# Retrieve comments, force string datatype
	comments = []
	for entry in flat_comments:
		full_entry = entry.body.encode(‘utf8’, ‘replace’)
		comments.append(str(full_entry))

	# Send to csv
	df = pd.DataFrame(comments).to_csv(filename, sep=’\t’, index=False)
```

### 2. Parse comments for submissons

The comments were littered with false positives. They had game titles with numbers (Dota 2, Far Cry 3), references to money ($25, 50$), and many conventions for submitting a number (2,430 or 2430 or 2’430). How did we deal with these? [Regular expressions](https://docs.python.org/2/library/re.html). They’re tough, they’re ugly; but they’re really good at parsing strings.

```python
# Search 1 or 2 numbers front of ‘,’ or ‘.’ or ”’ and 3 numbers back
search_pass_1 = re.search(r'[0-9]{1,2}(,|\.|\’)[0-9]{3}’, comment)
```

```python
# Searches 2 to 5 digit numbers with no commas
search_pass_2 = re.search(r'[0-9]{2,5}’, comment)
```

```python
# Search numbers with dollar signs in front or after
search_pass_3 = re.search(r'[^\$][0-9]{2,5}[^\$]’, comment)
```

The script goes through three passes: 1. search for patterns with special characters, 2. search for patterns without special characters, 3. eliminate references to dollar amounts. To avoid false positives induced from game expansions (Dota 2, Far Cry 3), the second pass ignores single digit numbers. We can ignore the single digit numbers because they have a very low chance of winning. Searching for dollar amounts also greatly reduced the false positives caused by references to money.

At this stage, we have taken 4,689 comments and parsed it down to 4,531 submissions (some comments don’t have submissions). Time to cleanup the data types and values!

### 3. Clean up the data

The current data has extra characters such as commas, periods, and apostrophes to delimit the thousands place in a number or at the end of a sentence. We simply iterate through our list, check for one or two characters in front of the extra character, remove the character, and transform the value to integers.

```python
search_pass = re.search(r'[0-9]{1,2}(,|\.|\’)[0-9]{3}’, num)
if search_pass:
	fixed = num.replace(‘.’, ”)
	fixed = fixed.replace(‘,’, ”)
	fixed = fixed.replace(‘\”, ”)
```

### 4. Determine the number with the highest win chance

A number with the most chances to win is the best. “Chances to win” are the amount of numbers that result in us winning. Let’s look at an example to better understand “chances.”

Example: if the giveaway was altered such that we now pick a number between 1 and 5 and there were two other participants who picked the numbers 1 and 4, the “chances to win” for selecting each number would be as follows:

| Number Selected | Chances to Win | Win % |
| :-: | :-: | :-: |
| 1 | 2 | 40% |
| 2 | 2 | 40% |
| 3 | 2 | 40% |
| 4 | 3 | 60% |
| 5 | 1 | 20% |

The results are not very intuitive. Picking the number 4 was advantageous because we could share a number and thus increase the amount of chances to win. The random selection win percent in this example (equal to 40%) is also not very intuitive because it does not equal 20% (1 out of the 5 numbers). This example shows how important it is to calculate the chances to win for every number.

And that’s what we’re going to do! We need to calculate the chances to win for every number between 1 and 50,000 and select the number with the highest amount of chances. Creating this dictionary of chances will also tell us the random selection win percent.

```python
# Counts the amount of chances to win before or after a number
def count_chances(x, y):
sub_calc = float(x-y-1)/2
return np.around(sub_calc, decimals=0)
```

The ‘count_chances’ function will count the amount of chances to win in front of or behind a number. If we’re looking to count the chances behind the current number, we set the back_val to the closest number less than the current number. If we’re looking to count the chances in front of the current number, we set the front_val to the closest number greater than the current number.

```python
back_val = next(obj for obj in unique_asc if obj &lt; num)
back_chance = count_chances(num,back_val)
```

```python
front_val = next(obj for obj in unique if obj &gt; num)
front_chance = count_chances(front_val,num)
```

We then add the back_chance, front_chance, and 1 to form the current number’s amount of chances. The value of 1 is added because the current number will always have at least one chance to win (itself).

```python
# Calculate total chance
chance = back_chance + front_chance + 1
chance_dict[num] = chance
```

Let’s now find the number with the largest amount of chances:

```python
best_number = max(chance_dict.iterkeys(), key=(lambda key: chance_dict[key]))
print best_number, chance_dict[best_number]
```

We can also calculate the random selection win percent by keeping track of a running average while we’re finding each number’s amount of chances:

```python
# Add to running average to calculate random selection win percent
chance_avg += chance/max_num
```

The complete Python script will be provided at the end of the post.

### 5. Visualize results with R

We’re almost done! Thus far, we’ve extracted, parsed, cleaned, and calculated our data. It’s ready to be viewed!

![Histogram of submitted numbers from 0 to 50,000, with tall labelled spikes at 1,337, 12,345, 33,333 and 42,069](images/number_count_labels1.png){width=1035 height=540}
^^ Frequency of submitted numbers (bin size = 100)

In R, we loaded the data into a dataframe and built a simple ggplot2 histogram with a blue gradient color scheme. Here’s the code I used:

```r
library(ggplot2)

# Import submissions data to Dataframe
setwd(“D:/Dropbox/Aaron/Projects/Raffle/”)
submissions <- read.csv(file=”submissions2.csv”, header=FALSE)
submissions  50)

# Make Count Histogram
m <- ggplot(submissions, aes(x=V1))
m + geom_histogram(aes(fill = ..count..), binwidth = 100) +
  labs(x=”Number”, y=”Count”) +
  theme(text = element_text(size=15)) +
  theme(legend.position = c(.95, .80))

# Import chances data to Dataframe
setwd(“D:/Dropbox/Aaron/Projects/Raffle/”)
chance_data <- read.csv(file=”chances.csv”)
```

## **End**

Thanks for taking this coding adventure with me. Feel free to leave me a comment telling me what you think or if there are better ways to extract/analyze data. I’ll see you around.

#### **References**

1. Steam discounts picture from [CultureMob](http://culturemob.com/steam-sales-capcom-deals-resident-evil-dead-resing-dmc-games)

You can find the complete script below!

```python collapse
import praw, re, pandas as pd, numpy as np

pd.set_option(‘display.width’, 10000)

username = ”
password = ”
filename = ‘reddit_comments3.txt’
site_id = ’39azbc’

def pull_comments(site_id):
	# Connect to Reddit API and initialize settings
	r = praw.Reddit(‘http://www.reddit.com/&#8217;)
	r.login(username, password)
	submission = r.get_submission(submission_id=site_id)
	submission.replace_more_comments(limit=None, threshold=0)
	flat_comments = praw.helpers.flatten_tree(submission.comments)

	# Retrieve comments, force string datatype
	comments = []
	for entry in flat_comments:
		full_entry = entry.body.encode(‘utf8’, ‘replace’)
		comments.append(str(full_entry))

	# Send to csv
	df = pd.DataFrame(comments).to_csv(filename, sep=’\t’, index=False)

def check_dollar_exceptions(num, comment, numbers, left_out):
	exception_list = [‘5′,’10’,’15’,’20’,’25’,’30’,’40’,’50’,’60’,’70’,’80’]

	if num in exception_list:
		# Search for numbers with dollar signs in front or after
		search_pass_3 = re.search(r'[^\$][0-9]{2,5}[^\$]’, comment)
		if search_pass_3:
			num = search_pass_3.group(0)
			numbers.append(num)
		else:
			left_out.append(comment)
		return True

	return False

def parse_comments(filename):
	numbers = []
	left_out = []
	df = pd.read_csv(filename, sep=’\t’)

	for i, row in df.iterrows():
		comment = row[0]
		# Searches for 1 or 2 numbers in front of a ‘,’ or ‘.’ or ”’ and 3 numbers
		search_pass_1 = re.search(r'[0-9]{1,2}(,|\.|\’)[0-9]{3}’, comment)

		if search_pass_1:
			num = search_pass_1.group(0)
			numbers.append(num)
		else:
			# Searches for 2 to 5 numbers
			search_pass_2 = re.search(r'[0-9]{2,5}’, comment)
			if search_pass_2:
				num = search_pass_2.group(0)
				if not check_dollar_exceptions(num, comment, numbers, left_out):
					numbers.append(num)
			else:
				left_out.append(comment)

	print “starting length: “, len(df.index)
	print “left out: “, len(left_out)
	print “counted: “, len(numbers)

	return numbers

def clean_and_sort(numbers, max_num = 50000):
	clean_numbers = [item for item in numbers if item > 0 and item  max_gap:
			max_gap = x-y
			max_x = x
			max_y = y

	choice_num = float(max_x + max_y)/2
	choice_num = int(choice_num)

	print “max: “, max_gap
	print “best number: “, choice_num

# Counts the amount of chances to win before or after a number
def count_chances(x, y):
	sub_calc = float(x-y-1)/2
	return np.around(sub_calc, decimals=0)

def find_random_probability(numbers, max_num = 50000):
	# Create sets
	numbers = clean_and_sort(numbers)
	unique = np.unique(numbers)
	unique_asc = unique[::-1]

	# Initialize the chance dictionary
	chance_dict = {}
	chance_dict[0] = 0
	chance_avg = 0

	# Calculate chance dictionary
	for x in range(max_num):
		print “Calculating chances for the number ” + str(num) + “…”
		num = x + 1
		# Calculate the number of chances to win from the back of num
		if num == 1:
			back_val = 1
		else:
			back_val = next(obj for obj in unique_asc if obj  num)
		front_chance = count_chances(front_val,num)

		# Calculate total chance
		chance = back_chance + front_chance + 1
		chance_dict[num] = chance

		# Add to running average to calculate random selection win percent
		chance_avg += chance/max_num

	return chance_avg, chance_dict

if __name__ == “__main__”:
	# pull_comments(site_id)
	complete_numbers = parse_comments(filename)
	clean_numbers = clean_up_numbers(complete_numbers)
	chance_avg, chance_dict = find_random_probability(clean_numbers)

	best_number = max(chance_dict.iterkeys(), key=(lambda key: chance_dict[key]))
	print best_number, chance_dict[best_number]
```
