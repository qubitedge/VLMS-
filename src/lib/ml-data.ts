import type { Course } from "./course-data";
import { mlShortNotes } from "./ml-short-notes";

export const mlCourse: Course = {
  id: "machine-learning",
  title: "Machine Learning Lab",
  shortNotes: mlShortNotes,
  objectives: [
    "To provide students with a practical understanding of core machine learning algorithms and their applications.",
    "To enable students to preprocess, clean, and prepare real-world datasets for machine learning tasks.",
    "To help students implement and evaluate supervised learning algorithms including classification and regression techniques.",
    "To familiarize students with unsupervised learning techniques such as clustering and expectation maximization.",
    "To develop the ability to tune algorithm parameters and evaluate model performance using appropriate metrics.",
    "To expose students to tools and libraries commonly used in the machine learning ecosystem such as Python (scikit-learn, NumPy, pandas), R, and Weka.",
    "To strengthen analytical and problem-solving skills by applying machine learning models to diverse datasets.",
    "To prepare students for advanced topics in deep learning, data science, and AI-driven applications."
  ],
  introduction: [
    "Machine Learning is a branch of Artificial Intelligence that enables systems to learn from data, identify patterns, and make decisions with minimal human intervention. It has become one of the most transformative technologies in fields such as healthcare, finance, e-commerce, computer vision, and natural language processing.",
    "This virtual laboratory provides a hands-on learning environment for students to explore and experiment with core machine learning algorithms and techniques using Python, R, or Weka. The lab is designed to bridge the gap between theoretical concepts taught in classrooms and their practical implementation on real-world datasets.",
    "Through a series of guided experiments, students will gain experience in data preprocessing, supervised learning, unsupervised learning, classification, regression, and clustering techniques. The experiments are structured progressively, starting from fundamental statistical measures and advancing to complex neural network and clustering algorithms.",
    "This lab is developed to support undergraduate and postgraduate students pursuing courses in Machine Learning, Data Science, Artificial Intelligence, and related disciplines."
  ],
  targetAudience: {
    primary: "Undergraduate students (B.Tech / B.E. / B.Sc.) pursuing courses in Computer Science, Information Technology, Electronics, or related engineering disciplines.",
    prerequisites: [
      "Programming fundamentals (preferably Python or R)",
      "Mathematics including statistics, probability, and linear algebra",
      "Basic concepts of data structures and algorithms"
    ],
    usefulFor: [
      "Postgraduate students (M.Tech / M.E. / M.Sc. / MCA) specializing in Artificial Intelligence, Machine Learning, Data Science, or Computer Applications.",
      "Research scholars and academicians who wish to explore and demonstrate machine learning concepts in a simulated environment.",
      "Faculty members who want to use the lab as a supplementary teaching tool to reinforce classroom learning.",
      "Professionals and self-learners who seek structured, experiment-based exposure to machine learning algorithms."
    ]
  },
  alignment: {
    university: "Various Universities Globally",
    department: "Computer Science and Engineering / IT",
    course: "Machine Learning Lab",
    credits: "L:0 T:0 P:3 C:1.5",
    yearSem: "Third / Fourth Year",
    branches: "CSE, IT, AI&DS, ECE",
    totalExperiments: "14 Guided Experiments",
    compiler: "Python 3 Runtime Environment",
    units: [
      { unit: "Unit I", topics: "Statistical Foundations, Data Preprocessing", weeks: "Week 1–2" },
      { unit: "Unit II", topics: "Instance-Based Learning, Tree-Based Models, Ensemble Methods", weeks: "Week 3–6" },
      { unit: "Unit III", topics: "Probabilistic Learning, Kernel Methods, Linear Models", weeks: "Week 7–10" },
      { unit: "Unit IV", topics: "Neural Networks", weeks: "Week 11" },
      { unit: "Unit V", topics: "Clustering Algorithms", weeks: "Week 12–14" }
    ]
  },
  weeks: [
    {
      title: "WEEK 1",
      objective: "Understand and compute essential statistical metrics that summarize datasets.",
      tutorial: "Tutorial 1: Statistical Foundations",
      labTitle: "Lab 1: Descriptive Statistics",
      experiments: [
        {
          id: "ml-w1-1",
          title: "Compute Central Tendency and Dispersion",
          desc: "Compute Central Tendency Measures: Mean, Median, Mode. Measure of Dispersion: Variance, Standard Deviation.",
          expected: "Successfully computed Mean, Median, Mode, Variance, and Standard Deviation for the given dataset.",
          content: {
            aim: {
              text: "To compute the measures of central tendency namely Mean, Median, and Mode, and measures of dispersion namely Variance and Standard Deviation for a given dataset using Python / R / Weka, and to interpret the statistical significance of each measure in understanding the distribution of data."
            },
            theory: [
              {
                title: "1. Descriptive Statistics",
                body: [
                  "Descriptive statistics summarize and describe the main features of a dataset. They provide simple summaries about the sample and the measures, forming the basis of quantitative analysis.",
                  "Descriptive statistics are broadly divided into two categories:",
                  "• Measures of Central Tendency — describe the center or typical value of a dataset",
                  "• Measures of Dispersion — describe the spread or variability of a dataset"
                ]
              },
              {
                title: "2. Measures of Central Tendency",
                body: [
                  "2.1 Mean (Arithmetic Mean)",
                  "The mean is the sum of all values in the dataset divided by the total number of values. It is the most commonly used measure of central tendency.",
                  "Formula: Mean (μ) = (x₁ + x₂ + x₃ + ... + xₙ) / n",
                  "Properties: Sensitive to extreme values (outliers), Uses all data points in its calculation, Best used for normally distributed data.",
                  "2.2 Median",
                  "The median is the middle value of a dataset when the values are arranged in ascending or descending order. If the number of observations is even, the median is the average of the two middle values.",
                  "Formula: If n is odd: Median = value at position (n+1)/2. If n is even: Median = average of values at positions n/2 and (n/2)+1.",
                  "Properties: Not affected by outliers, Best used for skewed distributions, Divides the dataset into two equal halves.",
                  "2.3 Mode",
                  "The mode is the value that appears most frequently in a dataset. A dataset can have no mode, one mode (unimodal), two modes (bimodal), or more than two modes (multimodal).",
                  "Properties: Can be used for both numerical and categorical data, Not affected by extreme values, May not exist or may not be unique."
                ]
              },
              {
                title: "3. Measures of Dispersion",
                body: [
                  "3.1 Variance",
                  "Variance measures how far each data point in the dataset is from the mean. It is the average of the squared differences from the mean.",
                  "Formula: Population Variance (σ²) = Σ(xᵢ - μ)² / n, Sample Variance (s²) = Σ(xᵢ - x̄)² / (n - 1)",
                  "Properties: Always non-negative, A variance of 0 means all values are identical, Higher variance indicates greater spread.",
                  "3.2 Standard Deviation",
                  "Standard deviation is the square root of variance. It expresses the spread of data in the same units as the original data, making it more interpretable than variance.",
                  "Formula: Population Standard Deviation (σ) = √(σ²), Sample Standard Deviation (s) = √(s²)",
                  "Properties: Expressed in the same unit as the data, A low standard deviation means values are close to the mean, A high standard deviation means values are spread out widely."
                ]
              },
              {
                title: "4. Relationship Between Measures",
                body: [
                  "Mean - Central Tendency - Sensitive to Outliers - Best Used When Data is symmetric",
                  "Median - Central Tendency - Not Sensitive to Outliers - Best Used When Data is skewed",
                  "Mode - Central Tendency - Not Sensitive to Outliers - Best Used When Categorical / Frequency data",
                  "Variance - Dispersion - Sensitive to Outliers - Best Used When Comparing spread across datasets",
                  "Standard Deviation - Dispersion - Sensitive to Outliers - Best Used When Interpreting spread in original units"
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool. Choose your preferred programming environment from the available options: Python (using NumPy, pandas, SciPy), R (using base functions), Weka (using the Explorer interface).",
              "Step 2: Load or Enter the Dataset. You may either enter a custom dataset manually using the input field provided, or Select a sample dataset from the dropdown list available in the simulation panel.",
              "Step 3: Inspect the Dataset. View the raw data values displayed in the table. Note the number of observations (n), the minimum value, and the maximum value.",
              "Step 4: Compute Measures of Central Tendency. Click the Compute Mean button to calculate and display the arithmetic mean. Click the Compute Median button to sort the data and identify the middle value. Click the Compute Mode button to identify the most frequently occurring value(s).",
              "Step 5: Compute Measures of Dispersion. Click the Compute Variance button to calculate variance using both population and sample formulas. Click the Compute Standard Deviation button to derive the standard deviation.",
              "Step 6: Visualize the Results. Observe the histogram or frequency distribution chart generated from the dataset. The mean, median, and mode values will be highlighted on the chart with distinct markers.",
              "Step 7: Interpret the Output. Compare the mean, median, and mode values. Analyze whether the distribution is symmetric, positively skewed, or negatively skewed based on the relationship between these values. Note the spread of the data from the variance and standard deviation values.",
              "Step 8: Change the Dataset. Modify the input data or select a different sample dataset to observe how the statistics change. Repeat Steps 3 to 7.",
              "Step 9: Record Observations. Note your computed values in the observation table provided. Answer the post-test questions based on your understanding."
            ],
            simulation: {
              code: "import numpy as np\nfrom scipy import stats\n\n# Dataset: 4, 7, 13, 2, 7, 9, 7, 3, 5, 11\ndata = [4, 7, 13, 2, 7, 9, 7, 3, 5, 11]\n\nmean = np.mean(data)\nmedian = np.median(data)\nmode = stats.mode(data, keepdims=False)[0]\n\nvar_pop = np.var(data)\nvar_sample = np.var(data, ddof=1)\n\nstd_pop = np.std(data)\nstd_sample = np.std(data, ddof=1)\n\nprint(f'Mean: {mean}')\nprint(f'Median: {median}')\nprint(f'Mode: {mode}')\nprint(f'Variance (Pop): {var_pop}')\nprint(f'Variance (Sample): {var_sample}')\nprint(f'Std Dev (Pop): {std_pop}')\nprint(f'Std Dev (Sample): {std_sample}')\n",
              steps: [
                { line: 1, annotation: "Import numpy and scipy.stats", memory: [], output: "" },
                { line: 5, annotation: "Load the dataset", memory: [{variable: "data", type: "list", value: "[4, 7, 13, 2, 7, 9, 7, 3, 5, 11]"}], output: "" },
                { line: 7, annotation: "Compute Mean", memory: [{variable: "mean", type: "float", value: "6.8"}], output: "" },
                { line: 8, annotation: "Compute Median", memory: [{variable: "median", type: "float", value: "7.0"}], output: "" },
                { line: 9, annotation: "Compute Mode", memory: [{variable: "mode", type: "float", value: "7.0"}], output: "" },
                { line: 11, annotation: "Compute Population Variance", memory: [{variable: "var_pop", type: "float", value: "10.16"}], output: "" },
                { line: 12, annotation: "Compute Sample Variance", memory: [{variable: "var_sample", type: "float", value: "11.288"}], output: "" },
                { line: 14, annotation: "Compute Population Std Dev", memory: [{variable: "std_pop", type: "float", value: "3.187"}], output: "" },
                { line: 15, annotation: "Compute Sample Std Dev", memory: [{variable: "std_sample", type: "float", value: "3.360"}], output: "" },
                { line: 17, annotation: "Print outputs", memory: [], output: "Mean: 6.8\nMedian: 7.0\nMode: 7.0\nVariance (Pop): 10.16\nVariance (Sample): 11.288888888888888\nStd Dev (Pop): 3.1874754901019623\nStd Dev (Sample): 3.3598941782267675" }
              ]
            },
            pretest: [],
            posttest:[]
          }
        }
      ]
    },
    {
      title: "WEEK 2",
      objective: "Learn to clean and prepare raw data for machine learning models.",
      tutorial: "Tutorial 2: Data Preprocessing",
      labTitle: "Lab 2: Data Cleaning & Feature Selection",
      experiments: [
        {
          id: "ml-w2-1",
          title: "Data Pre-processing Techniques",
          desc: "Apply the following Pre-processing techniques for a given dataset: a. Attribute Selection b. Handling Missing Values c. Discretization d. Elimination of Outliers.",
          expected: "Dataset successfully cleaned, missing values handled, continuous variables discretized, and outliers eliminated.",
          content: {
            aim: {
              text: "To apply various data preprocessing techniques on a given raw dataset, including Attribute Selection, Handling Missing Values, Discretization, and Elimination of Outliers, using Python / R / Weka, and to understand the importance of clean and well-prepared data in building effective machine learning models."
            },
            theory: [
              {
                title: "1. Introduction to Data Preprocessing",
                body: [
                  "Real-world data is often incomplete, inconsistent, noisy, and unstructured. Feeding such raw data directly into a machine learning model leads to poor performance, inaccurate predictions, and unreliable results. Data preprocessing is the step that transforms raw data into a format that is suitable for machine learning.",
                  "The key goals of data preprocessing are:",
                  "• To improve the quality of data",
                  "• To reduce redundancy and irrelevant information",
                  "• To make the data consistent and complete",
                  "• To improve the accuracy and efficiency of the machine learning model"
                ]
              },
              {
                title: "2. Attribute Selection (Feature Selection)",
                body: [
                  "Attribute selection, also known as Feature Selection, is the process of identifying and selecting the most relevant attributes (features) from the dataset and removing irrelevant or redundant ones.",
                  "Why Attribute Selection is Important:",
                  "• Reduces the dimensionality of the dataset",
                  "• Decreases model training time",
                  "• Reduces the risk of overfitting",
                  "• Improves model accuracy and interpretability",
                  "Common Methods of Attribute Selection:",
                  "• Filter Method: Selects features based on statistical scores independent of any machine learning algorithm (e.g., Correlation, Chi-Square test).",
                  "• Wrapper Method: Uses a machine learning algorithm to evaluate feature subsets and selects the best performing combination (e.g., Recursive Feature Elimination).",
                  "• Embedded Method: Feature selection is performed as part of the model training process (e.g., LASSO Regression, Decision Trees).",
                  "Correlation-Based Selection:",
                  "• If two features have high correlation with each other but low correlation with the target variable, one can be removed.",
                  "• Features with near-zero variance carry little information and can be dropped."
                ]
              },
              {
                title: "3. Handling Missing Values",
                body: [
                  "Missing values occur when no data value is stored for a variable in an observation. This can happen due to data entry errors, equipment malfunctions, or survey non-responses.",
                  "Types of Missing Data:",
                  "• Missing Completely at Random (MCAR): Missingness has no relationship with any variable.",
                  "• Missing at Random (MAR): Missingness is related to observed data but not to the missing value itself.",
                  "• Missing Not at Random (MNAR): Missingness is related to the unobserved (missing) value itself.",
                  "Techniques to Handle Missing Values:",
                  "• Deletion (Listwise): Remove rows with missing values. Best Used When: Very few rows have missing values.",
                  "• Mean Imputation: Replace missing value with column mean. Best Used When: Data is numerical and normally distributed.",
                  "• Median Imputation: Replace missing value with column median. Best Used When: Data is numerical and skewed.",
                  "• Mode Imputation: Replace missing value with column mode. Best Used When: Data is categorical.",
                  "• Forward/Backward Fill: Fill with the previous or next observed value. Best Used When: Time-series data.",
                  "• Predictive Imputation: Use a regression or KNN model to predict the missing value. Best Used When: Complex datasets with patterns."
                ]
              },
              {
                title: "4. Discretization",
                body: [
                  "Discretization is the process of converting continuous numerical attributes into discrete categorical intervals or bins. This is also called binning.",
                  "Why Discretization is Used:",
                  "• Some machine learning algorithms work better with categorical data.",
                  "• Reduces the effect of minor observation errors.",
                  "• Simplifies the model and makes it more interpretable.",
                  "• Helps in handling outliers indirectly.",
                  "Types of Discretization:",
                  "• Equal Width Binning: Divides the range of data into equal-sized intervals (e.g., Age: 0–20, 21–40).",
                  "• Equal Frequency Binning: Each bin contains approximately the same number of data points (e.g., Quartile-based binning).",
                  "• Custom / Domain-Based Binning: Intervals defined based on domain knowledge (e.g., Income: Low, Medium, High)."
                ]
              },
              {
                title: "5. Elimination of Outliers",
                body: [
                  "An outlier is a data point that differs significantly from other observations in the dataset. Outliers can distort statistical measures and negatively impact model performance.",
                  "Sources of Outliers: Data entry errors, Measurement errors, Natural variability in the data, Experimental errors.",
                  "Methods to Detect Outliers:",
                  "• Z-Score Method: A data point is an outlier if its Z-Score is beyond ±3 standard deviations from the mean.",
                  "• IQR Method: Values below Q1 − 1.5×IQR or above Q3 + 1.5×IQR are considered outliers.",
                  "• Box Plot: Visual method; data points plotted beyond the whiskers are outliers.",
                  "• Scatter Plot: Visual inspection of data distribution to identify extreme values.",
                  "IQR Method Formula:",
                  "• Q1 = 25th Percentile, Q3 = 75th Percentile, IQR = Q3 − Q1",
                  "• Lower Bound = Q1 − 1.5 × IQR, Upper Bound = Q3 + 1.5 × IQR",
                  "Handling Outliers:",
                  "• Remove the outlier record entirely.",
                  "• Cap the value at the lower or upper bound (Winsorization).",
                  "• Replace with mean or median.",
                  "• Keep the outlier if it represents genuine data."
                ]
              },
              {
                title: "6. Summary of Data Preprocessing Pipeline",
                body: [
                  "Raw Data → Attribute Selection → Handle Missing Values → Discretization → Outlier Elimination → Preprocessed Clean Data → Machine Learning Model"
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool. Choose your preferred programming environment from the available options (Python, R, Weka).",
              "Step 2: Load the Dataset. Select a sample dataset from the dropdown list provided in the simulation panel. View the raw dataset in the data preview table.",
              "Step 3: Attribute Selection. View all available attributes (columns). Select the attributes to KEEP. Deselect irrelevant attributes.",
              "Step 4: Handle Missing Values. The simulation highlights cells with missing values in red. Choose a strategy (Remove rows, Replace with Mean/Median/Mode).",
              "Step 5: Discretization. Select a continuous numerical attribute. Choose the type of binning and number of bins.",
              "Step 6: Eliminate Outliers. Select a numerical attribute. Choose detection method (Z-Score or IQR). Choose handling strategy (Remove, Cap, Replace).",
              "Step 7: View Preprocessed Dataset. View the final cleaned dataset in the output table. Compare Before and After statistics.",
              "Step 8: Download / Export Results. Save the cleaned data as a CSV file.",
              "Step 9: Record Observations and Attempt Post-Test."
            ],
            simulation: {
              code: "import pandas as pd\nimport numpy as np\n\n# Load Data\ndata = pd.DataFrame({'Age': [25, np.nan, 22, 120, 28], 'Salary': [50000, 60000, 55000, 200000, np.nan]})\n\n# Handle Missing Values\nmean_age = data['Age'].mean()\ndata['Age'].fillna(mean_age, inplace=True)\n\nmedian_salary = data['Salary'].median()\ndata['Salary'].fillna(median_salary, inplace=True)\n\n# Outlier Elimination (Age < 100)\ndata = data[data['Age'] < 100]\n\nprint(\"Preprocessing Complete\")\nprint(data)",
              steps: [
                { line: 1, annotation: "Import pandas and numpy", memory: [], output: "" },
                { line: 5, annotation: "Load the raw dataset with missing values and outliers", memory: [{variable: "data", type: "DataFrame", value: "5 rows, 2 cols"}], output: "" },
                { line: 8, annotation: "Calculate Mean Age", memory: [{variable: "mean_age", type: "float", value: "48.75"}], output: "" },
                { line: 9, annotation: "Fill missing Age with Mean", memory: [{variable: "data['Age']", type: "Series", value: "Updated"}], output: "" },
                { line: 11, annotation: "Calculate Median Salary", memory: [{variable: "median_salary", type: "float", value: "57500.0"}], output: "" },
                { line: 12, annotation: "Fill missing Salary with Median", memory: [{variable: "data['Salary']", type: "Series", value: "Updated"}], output: "" },
                { line: 15, annotation: "Filter out Age outliers (>100)", memory: [{variable: "data", type: "DataFrame", value: "4 rows, 2 cols"}], output: "" },
                { line: 18, annotation: "Print final preprocessed dataset", memory: [], output: "Preprocessing Complete\n    Age   Salary\n0  25.0  50000.0\n1  48.7  60000.0\n2  22.0  55000.0\n4  28.0  57500.0" }
              ]
            },
            pretest:[],
            posttest: []
          }
        }
      ]
    },
    {
      title: "WEEK 3",
      objective: "Understand and implement Instance-Based Learning techniques.",
      tutorial: "Tutorial 3: Instance-Based Learning",
      labTitle: "Lab 3: K-Nearest Neighbors",
      experiments: [
        {
          id: "ml-w3-1",
          title: "KNN for Classification and Regression",
          desc: "Apply KNN algorithm for classification and regression on a standard dataset.",
          expected: "Successfully trained and evaluated KNN models for both classification and regression tasks.",
          content: {
            aim: {
              text: "To apply the K-Nearest Neighbors (KNN) algorithm for both Classification and Regression tasks on a given dataset using Python / R / Weka, to evaluate the model performance using appropriate metrics, and to understand the effect of varying the value of K on the model's accuracy and prediction quality."
            },
            theory: [
              {
                title: "1. Introduction to Instance-Based Learning",
                body: [
                  "Instance-Based Learning (IBL) is a family of machine learning algorithms that do not build an explicit model during the training phase. Instead, they store all training instances and make predictions by comparing new instances to the stored ones at the time of prediction.",
                  "Key Characteristics of Instance-Based Learning:",
                  "• No training phase — the algorithm is called a Lazy Learner",
                  "• Predictions are made at query time by comparing to stored examples",
                  "• Very sensitive to the local structure of the data",
                  "• Computationally expensive at prediction time",
                  "The most widely used Instance-Based Learning algorithm is K-Nearest Neighbors (KNN)."
                ]
              },
              {
                title: "2. K-Nearest Neighbors (KNN) Algorithm",
                body: [
                  "KNN is a simple, non-parametric, supervised machine learning algorithm that can be used for both classification and regression tasks. The core idea is that similar data points exist close to each other in the feature space.",
                  "Core Assumption: Data points that are close to each other in the feature space are likely to belong to the same class or have similar output values."
                ]
              },
              {
                title: "3. Distance Metrics",
                body: [
                  "The concept of 'nearness' in KNN is measured using distance metrics. The most commonly used are:",
                  "• Euclidean Distance: The straight-line distance between two points in n-dimensional space.",
                  "• Manhattan Distance: The sum of the absolute differences between coordinates of two points.",
                  "• Minkowski Distance: A generalized distance metric that unifies Euclidean and Manhattan distances."
                ]
              },
              {
                title: "4. KNN for Classification",
                body: [
                  "In classification, KNN predicts the class label of a new data point based on the majority class among its K nearest neighbors.",
                  "Steps:",
                  "1. Choose the value of K",
                  "2. Calculate the distance between the new data point and all training data points",
                  "3. Sort the distances in ascending order",
                  "4. Select the top K nearest neighbors",
                  "5. Perform majority voting among the K neighbors",
                  "6. Assign the most frequent class label as the predicted class",
                  "Evaluation Metrics for Classification:",
                  "• Accuracy, Precision, Recall, F1-Score, Confusion Matrix."
                ]
              },
              {
                title: "5. KNN for Regression",
                body: [
                  "In regression, KNN predicts a continuous numerical output for a new data point based on the average (or weighted average) of the output values of its K nearest neighbors.",
                  "Steps:",
                  "1. Choose the value of K",
                  "2. Calculate the distance between the new data point and all training data points",
                  "3. Sort the distances in ascending order",
                  "4. Select the top K nearest neighbors",
                  "5. Compute the average of the output values of the K neighbors",
                  "6. Assign the computed average as the predicted output value",
                  "Evaluation Metrics for Regression:",
                  "• Mean Absolute Error (MAE), Mean Squared Error (MSE), Root Mean Squared Error (RMSE), R² Score."
                ]
              },
              {
                title: "6. Choosing the Right Value of K",
                body: [
                  "The value of K is the most critical hyperparameter in KNN. It controls the bias-variance tradeoff:",
                  "• Very Small (K = 1): Low bias, high variance — model overfits, sensitive to noise",
                  "• Very Large (K = n): High bias, low variance — model underfits, ignores local patterns",
                  "• Optimal K: Balanced bias and variance — determined by cross-validation",
                  "General Guidelines:",
                  "• Use odd values of K for binary classification to avoid ties.",
                  "• Use cross-validation or elbow method to find the optimal K."
                ]
              },
              {
                title: "7. Feature Scaling in KNN",
                body: [
                  "Since KNN relies on distance calculations, features with larger scales dominate the distance computation. Therefore, feature scaling is mandatory before applying KNN.",
                  "Common Scaling Techniques:",
                  "• Min-Max Normalization: Scales values to range [0, 1]",
                  "• Z-Score Standardization: Scales to mean 0 and standard deviation 1"
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool. Choose your preferred programming environment.",
              "Step 2: Select Task Type. Choose Classification or Regression.",
              "Step 3: Load the Dataset. Select a dataset from the dropdown list.",
              "Step 4: Explore the Dataset. Review the dataset summary and identify required preprocessing.",
              "Step 5: Preprocess the Data. Apply Min-Max Normalization or Z-Score Standardization. Split the dataset.",
              "Step 6: Set the Value of K. Use the K-value slider (1 to 20). Select the distance metric.",
              "Step 7: Train and Predict. Click the Run KNN button to train the model.",
              "Step 8: Evaluate Performance. View the relevant metrics (Accuracy/F1 for Classification, RMSE/MAE for Regression).",
              "Step 9: Tune the Value of K. Use the K vs Accuracy / K vs RMSE plot to find the optimal K.",
              "Step 10: Visualize Decision Boundary (Classification Only). View the 2D decision boundary plot.",
              "Step 11: Record Observations and Attempt Post-Test."
            ],
            simulation: {
              code: "from sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import accuracy_score\nimport numpy as np\n\n# Load Dataset\nX = np.array([[1, 2], [1, 4], [1, 0], [10, 2], [10, 4], [10, 0]])\ny = np.array([0, 0, 0, 1, 1, 1])\n\n# Train-Test Split\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.33, random_state=42)\n\n# KNN Initialization\nknn = KNeighborsClassifier(n_neighbors=3)\n\n# Train Model\nknn.fit(X_train, y_train)\n\n# Predict\ny_pred = knn.predict(X_test)\n\n# Evaluate\naccuracy = accuracy_score(y_test, y_pred)\nprint(f\"Accuracy: {accuracy * 100}%\")",
              steps: [
                { line: 1, annotation: "Import sklearn libraries", memory: [], output: "" },
                { line: 7, annotation: "Load Features (X)", memory: [{variable: "X", type: "ndarray", value: "shape (6, 2)"}], output: "" },
                { line: 8, annotation: "Load Labels (y)", memory: [{variable: "y", type: "ndarray", value: "shape (6,)"}], output: "" },
                { line: 11, annotation: "Split data into training and test sets", memory: [{variable: "X_train", type: "ndarray", value: "shape (4, 2)"}, {variable: "X_test", type: "ndarray", value: "shape (2, 2)"}], output: "" },
                { line: 14, annotation: "Initialize KNN Classifier with K=3", memory: [{variable: "knn", type: "KNeighborsClassifier", value: "n_neighbors=3"}], output: "" },
                { line: 17, annotation: "Train the model", memory: [{variable: "knn", type: "KNeighborsClassifier", value: "Fitted"}], output: "" },
                { line: 20, annotation: "Make predictions on test set", memory: [{variable: "y_pred", type: "ndarray", value: "[0, 1]"}], output: "" },
                { line: 23, annotation: "Calculate accuracy", memory: [{variable: "accuracy", type: "float", value: "1.0"}], output: "" },
                { line: 24, annotation: "Print final evaluation", memory: [], output: "Accuracy: 100.0%" }
              ]
            },
            pretest: [],
            posttest: []
          }
        }
      ]
    },
    {
      title: "WEEK 4",
      objective: "Construct and tune Decision Trees for classification tasks.",
      tutorial: "Tutorial 4: Tree-Based Classification",
      labTitle: "Lab 4: Decision Tree Classifier",
      experiments: [
        {
          id: "ml-w4-1",
          title: "Decision Tree Classification and Tuning",
          desc: "Demonstrate Decision Tree algorithm for a classification problem and perform parameter tuning for better results.",
          expected: "Decision Tree classifier trained, visualized, and optimized using hyperparameter tuning (e.g., max_depth, min_samples_split).",
          content: {
            aim: {
              text: "To implement the Decision Tree algorithm for a classification problem using Python / R / Weka, to visualize the constructed tree, to evaluate the model performance using standard classification metrics, and to perform parameter tuning techniques such as controlling tree depth, minimum samples per split, and pruning to achieve better generalization results."
            },
            theory: [
              {
                title: "1. Introduction to Decision Trees",
                body: [
                  "A Decision Tree is a supervised machine learning algorithm that uses a tree-like model of decisions and their possible consequences to perform classification and regression tasks. It mimics human decision-making by splitting data into subsets based on the most significant features at each step.",
                  "Decision Trees are one of the most interpretable and widely used machine learning models. They form the foundation for more powerful ensemble methods such as Random Forest, Gradient Boosting, and XGBoost.",
                  "Key Terminology:",
                  "• Root Node: The topmost node representing the entire dataset and the first split",
                  "• Internal Node: A node that represents a feature test and splits into child nodes",
                  "• Branch: A connection between nodes representing the outcome of a test",
                  "• Leaf Node: A terminal node that holds the final predicted class label",
                  "• Depth: The length of the longest path from the root node to a leaf node",
                  "• Splitting: The process of dividing a node into two or more sub-nodes",
                  "• Pruning: The process of removing branches that provide little predictive power"
                ]
              },
              {
                title: "2. How a Decision Tree Works",
                body: [
                  "The algorithm recursively splits the dataset into subsets based on feature values. At each node, it selects the feature and threshold that best separates the data according to a chosen splitting criterion.",
                  "General Steps:",
                  "1. Start with the entire dataset at the Root Node",
                  "2. Select the best feature to split the data using a splitting criterion",
                  "3. Split the dataset into subsets based on the selected feature and threshold",
                  "4. Repeat the process recursively for each subset",
                  "5. Stop splitting when one of the stopping conditions is met: All instances in a node belong to the same class, Maximum tree depth is reached, Minimum number of samples per node is reached, or No further information gain is possible",
                  "6. Assign the majority class of each leaf node as the prediction"
                ]
              },
              {
                title: "3. Splitting Criteria",
                body: [
                  "The splitting criterion determines which feature and threshold to use at each node to divide the data most effectively.",
                  "3.1 Entropy and Information Gain (ID3 Algorithm)",
                  "Entropy measures the impurity or disorder in a dataset. A pure node (all instances of one class) has entropy = 0.",
                  "Entropy Formula: H(S) = − Σ pᵢ × log₂(pᵢ)",
                  "Information Gain Formula: IG(S, A) = H(S) − Σ (|Sᵥ| / |S|) × H(Sᵥ)",
                  "3.2 Gini Impurity (CART Algorithm)",
                  "Gini Impurity measures the probability of incorrectly classifying a randomly chosen instance if it were randomly labelled according to the class distribution in the node.",
                  "Gini Impurity Formula: Gini(S) = 1 − Σ pᵢ²",
                  "Gini Gain Formula: Gini Gain(S, A) = Gini(S) − Σ (|Sᵥ| / |S|) × Gini(Sᵥ)",
                  "The feature with the lowest Gini Impurity (highest Gini Gain) is selected for splitting."
                ]
              },
              {
                title: "4. Popular Decision Tree Algorithms",
                body: [
                  "• ID3: Information Gain (Entropy), Multi-way split, no handling of missing values",
                  "• C4.5: Gain Ratio, Multi-way split, handles missing values",
                  "• CART: Gini Impurity, Binary split, handles missing values",
                  "• CHAID: Chi-Square Test, Multi-way split, handles missing values"
                ]
              },
              {
                title: "5. Overfitting in Decision Trees",
                body: [
                  "A fully grown Decision Tree tends to overfit the training data by creating very specific rules that do not generalize to unseen data. This happens when the tree is too deep, leaf nodes contain very few samples, or the tree memorizes noise in the training data.",
                  "Signs of Overfitting: Very high training accuracy but low testing accuracy, a very deep and complex tree structure, leaf nodes with only one or two training instances."
                ]
              },
              {
                title: "6. Parameter Tuning Techniques",
                body: [
                  "Parameter tuning (also called Hyperparameter Tuning) is the process of adjusting the model's parameters to reduce overfitting and improve generalization.",
                  "6.1 Pre-Pruning (Early Stopping)",
                  "Pre-Pruning stops the tree from growing by imposing constraints during tree construction.",
                  "• max_depth: Maximum depth of the tree (reduces overfitting)",
                  "• min_samples_split: Minimum samples required to split a node (reduces overfitting)",
                  "• min_samples_leaf: Minimum samples required at a leaf node (reduces overfitting)",
                  "• max_features: Number of features to consider for each split (controls randomness)",
                  "• max_leaf_nodes: Maximum number of leaf nodes allowed (limits tree complexity)",
                  "6.2 Post-Pruning (Cost Complexity Pruning)",
                  "Post-Pruning first grows the full tree and then removes branches that do not improve generalization on the validation set.",
                  "Cost Complexity Pruning (CCP) uses a parameter alpha (α). Higher alpha → more aggressive pruning → simpler tree.",
                  "Pruning Formula: Cost Complexity = Error Rate + α × Number of Leaf Nodes"
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool. Choose your preferred programming environment.",
              "Step 2: Load the Dataset. Select a dataset from the dropdown list.",
              "Step 3: Explore and Preprocess the Dataset. Review the class distribution bar chart and handle any missing values.",
              "Step 4: Set the Train-Test Split. Adjust the slider (default: 80% train, 20% test).",
              "Step 5: Select the Splitting Criterion. Choose Gini Impurity or Entropy.",
              "Step 6: Set Initial Parameters. Leave max_depth: None, min_samples_split: 2, min_samples_leaf: 1.",
              "Step 7: Train the Decision Tree. Click the Train Decision Tree button and observe the fully grown tree visualization.",
              "Step 8: Evaluate the Initial Model. View the Confusion Matrix, Accuracy, Precision, Recall, and F1-Score.",
              "Step 9: Perform Parameter Tuning. Adjust max_depth, min_samples_split, min_samples_leaf, and ccp_alpha.",
              "Step 10: View the Parameter Tuning Plots. Observe the Depth vs Accuracy plot and Alpha vs Accuracy plot.",
              "Step 11: Compare Before and After Tuning. View the side-by-side comparison of tree structure and metrics.",
              "Step 12: Visualize Feature Importance. View the Feature Importance bar chart.",
              "Step 13: Record Observations.",
              "Step 14: Attempt Post-Test."
            ],
            simulation: {
              code: "from sklearn.tree import DecisionTreeClassifier\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import accuracy_score\nimport pandas as pd\n\n# Load Dataset\ndf = pd.DataFrame({'Feature1': [1,2,3,4,5], 'Target': [0,0,1,1,1]})\nX = df[['Feature1']]\ny = df['Target']\n\n# Train-Test Split\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)\n\n# Decision Tree Initialization\ndt = DecisionTreeClassifier(criterion='gini', max_depth=2)\n\n# Train Model\ndt.fit(X_train, y_train)\n\n# Predict\ny_pred = dt.predict(X_test)\n\n# Evaluate\nprint(f\"Accuracy: {accuracy_score(y_test, y_pred) * 100}%\")",
              steps: [
                { line: 1, annotation: "Import sklearn libraries", memory: [], output: "" },
                { line: 8, annotation: "Load Features (X)", memory: [{variable: "X", type: "DataFrame", value: "shape (5, 1)"}], output: "" },
                { line: 9, annotation: "Load Labels (y)", memory: [{variable: "y", type: "Series", value: "shape (5,)"}], output: "" },
                { line: 12, annotation: "Split data into training and test sets", memory: [{variable: "X_train", type: "DataFrame", value: "shape (4, 1)"}], output: "" },
                { line: 15, annotation: "Initialize Decision Tree Classifier", memory: [{variable: "dt", type: "DecisionTreeClassifier", value: "max_depth=2"}], output: "" },
                { line: 18, annotation: "Train the model", memory: [{variable: "dt", type: "DecisionTreeClassifier", value: "Fitted"}], output: "" },
                { line: 21, annotation: "Make predictions on test set", memory: [{variable: "y_pred", type: "ndarray", value: "[0]"}], output: "" },
                { line: 24, annotation: "Calculate and print accuracy", memory: [], output: "Accuracy: 100.0%" }
              ]
            },
            pretest: [],
            posttest: []
          }
        }
      ]
    },
    {
      title: "WEEK 5",
      objective: "Apply Tree-Based Models to predict continuous numerical values.",
      tutorial: "Tutorial 5: Tree-Based Regression",
      labTitle: "Lab 5: Decision Tree Regressor",
      experiments: [
        {
          id: "ml-w5-1",
          title: "Decision Tree for Regression",
          desc: "Demonstrate Decision Tree algorithm for a regression problem.",
          expected: "Decision Tree regressor trained and evaluated using metrics such as Mean Squared Error (MSE).",
          content: {
            aim: {
              text: "To implement the Decision Tree Regressor algorithm for a regression problem using Python / R / Weka, to visualize the constructed regression tree, to evaluate model performance using standard regression metrics such as MAE, MSE, RMSE, and R² Score, and to understand how the tree structure captures non-linear relationships between input features and a continuous target variable."
            },
            theory: [
              {
                title: "1. Introduction to Decision Tree Regression",
                body: [
                  "A Decision Tree Regressor is a supervised machine learning model that predicts a continuous numerical output by recursively partitioning the input feature space into rectangular regions and assigning a constant predicted value (the mean of training instances) to each region.",
                  "Unlike linear regression which assumes a linear relationship between features and output, a Decision Tree Regressor can naturally capture non-linear and complex relationships without requiring any transformation of the data.",
                  "Decision Tree Regression forms the backbone of powerful ensemble regression methods such as Random Forest Regressor, Gradient Boosted Trees, and XGBoost."
                ]
              },
              {
                title: "2. How Decision Tree Regression Works",
                body: [
                  "Core Idea: The algorithm divides the feature space into a set of non-overlapping rectangular regions. For a new input data point, the tree traverses from the root to a leaf node based on feature conditions, and the predicted output is the mean of all training instances that fall in that leaf node's region.",
                  "Step-by-Step Process:",
                  "1. Start with all training instances at the Root Node",
                  "2. Select the feature and threshold that minimizes the splitting criterion (MSE or MAE)",
                  "3. Split the dataset into two subsets",
                  "4. Repeat the splitting process recursively for each child node",
                  "5. Stop splitting when a stopping condition is met (maximum depth, minimum samples, etc.)",
                  "6. At each leaf node, assign the mean of the target values of all training instances in that node as the predicted output"
                ]
              },
              {
                title: "3. Splitting Criterion for Regression",
                body: [
                  "Unlike classification trees that use Gini Impurity or Entropy, regression trees use variance-based metrics to select the best split.",
                  "3.1 Mean Squared Error (MSE) — Primary Criterion",
                  "The algorithm selects the split that minimizes the weighted sum of MSE across the two child nodes.",
                  "MSE at a Node Formula: MSE(node) = (1 / n) × Σ (yᵢ − ȳ)²",
                  "Best Split = argmin [ (nₗ / n) × MSE(left) + (nᵣ / n) × MSE(right) ]",
                  "3.2 Mean Absolute Error (MAE) — Alternative Criterion",
                  "MAE is more robust to outliers than MSE and uses the median instead of the mean as the predicted value at each leaf."
                ]
              },
              {
                title: "4. Evaluation Metrics for Regression",
                body: [
                  "• Mean Absolute Error (MAE): Measures the average absolute difference between actual and predicted values. Less sensitive to outliers.",
                  "• Mean Squared Error (MSE): Measures the average squared difference between actual and predicted values. Penalizes large errors more heavily.",
                  "• Root Mean Squared Error (RMSE): The square root of MSE. Expressed in the same units as the target variable making it more interpretable than MSE.",
                  "• R² Score (Coefficient of Determination): Measures the proportion of variance in the target variable that is explained by the model."
                ]
              },
              {
                title: "5. Overfitting in Decision Tree Regression",
                body: [
                  "A fully grown Decision Tree Regressor tends to memorize the training data by creating very specific leaf regions for individual instances, leading to poor generalization.",
                  "Signs of Overfitting in Regression: Very low training MSE / RMSE but high testing MSE / RMSE, Very high training R² but significantly lower testing R², A very deep tree with leaf nodes containing very few instances, Extremely jagged and irregular predicted output curve.",
                  "Controlling Overfitting involves parameters like max_depth, min_samples_split, min_samples_leaf, max_leaf_nodes, and ccp_alpha."
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool. Choose your preferred programming environment.",
              "Step 2: Load the Dataset. Select a dataset from the dropdown list.",
              "Step 3: Explore the Dataset. Review the dataset summary and identify required preprocessing.",
              "Step 4: Preprocess the Dataset. Handle any missing values or categorical encodings.",
              "Step 5: Set the Train-Test Split. Adjust the Train-Test Split slider.",
              "Step 6: Select the Splitting Criterion. Choose MSE, MAE, or Friedman MSE.",
              "Step 7: Set Initial Parameters. Leave parameters at default values for the initial run.",
              "Step 8: Train the Decision Tree Regressor. Click the Train Decision Tree Regressor button.",
              "Step 9: Evaluate the Initial Model. View performance metrics (MAE, MSE, RMSE, R²).",
              "Step 10: Observe the Predicted Output Curve. View the Step Function plot.",
              "Step 11: Perform Parameter Tuning. Adjust max_depth, min_samples_split, min_samples_leaf, ccp_alpha.",
              "Step 12: View the Tuning Plots. Observe Depth vs RMSE and Alpha vs R².",
              "Step 13: Compare Before and After Tuning. View the side-by-side comparisons.",
              "Step 14: Visualize Feature Importance.",
              "Step 15: Record Observations.",
              "Step 16: Attempt Post-Test."
            ],
            simulation: {
              code: "from sklearn.tree import DecisionTreeRegressor\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import mean_squared_error\nimport pandas as pd\n\n# Load Dataset\ndf = pd.DataFrame({'Feature1': [1,2,3,4,5], 'Target': [10.5, 20.1, 30.5, 40.2, 50.8]})\nX = df[['Feature1']]\ny = df['Target']\n\n# Train-Test Split\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)\n\n# Decision Tree Initialization\ndt = DecisionTreeRegressor(criterion='squared_error', max_depth=3)\n\n# Train Model\ndt.fit(X_train, y_train)\n\n# Predict\ny_pred = dt.predict(X_test)\n\n# Evaluate\nmse = mean_squared_error(y_test, y_pred)\nprint(f\"MSE: {mse}\")",
              steps: [
                { line: 1, annotation: "Import sklearn libraries", memory: [], output: "" },
                { line: 8, annotation: "Load Features (X)", memory: [{variable: "X", type: "DataFrame", value: "shape (5, 1)"}], output: "" },
                { line: 9, annotation: "Load Labels (y)", memory: [{variable: "y", type: "Series", value: "shape (5,)"}], output: "" },
                { line: 12, annotation: "Split data into training and test sets", memory: [{variable: "X_train", type: "DataFrame", value: "shape (4, 1)"}], output: "" },
                { line: 15, annotation: "Initialize Decision Tree Regressor", memory: [{variable: "dt", type: "DecisionTreeRegressor", value: "max_depth=3"}], output: "" },
                { line: 18, annotation: "Train the model", memory: [{variable: "dt", type: "DecisionTreeRegressor", value: "Fitted"}], output: "" },
                { line: 21, annotation: "Make predictions on test set", memory: [{variable: "y_pred", type: "ndarray", value: "[20.1]"}], output: "" },
                { line: 24, annotation: "Calculate and print MSE", memory: [], output: "MSE: 0.0" }
              ]
            },
            pretest: [],
            posttest: []
          }
        }
      ]
    },
    {
      title: "WEEK 6",
      objective: "Improve model accuracy and robustness using Ensemble Learning.",
      tutorial: "Tutorial 6: Ensemble Methods",
      labTitle: "Lab 6: Random Forests",
      experiments: [
        {
          id: "ml-w6-1",
          title: "Random Forest Algorithm",
          desc: "Apply Random Forest algorithm for classification and regression.",
          expected: "Random Forest models successfully applied to both classification and regression tasks, demonstrating improved performance over single trees.",
          content: {
            aim: {
              text: "To implement the Random Forest algorithm for both Classification and Regression tasks on a given dataset using Python / R / Weka, to evaluate model performance using appropriate metrics, to analyze the effect of key hyperparameters such as the number of trees and maximum features on model performance, and to understand how ensemble learning improves accuracy and reduces overfitting compared to a single Decision Tree."
            },
            theory: [
              {
                title: "1. Introduction to Ensemble Learning",
                body: [
                  "Ensemble Learning is a machine learning paradigm where multiple individual models (called base learners or weak learners) are trained and their predictions are combined to produce a final output that is more accurate and robust than any single model alone.",
                  "The core motivation behind ensemble learning is the principle that a group of diverse, moderately accurate models collectively outperforms any individual model.",
                  "Three Main Ensemble Strategies:",
                  "• Bagging: Train multiple models in parallel on different bootstrap samples and aggregate predictions (e.g. Random Forest).",
                  "• Boosting: Train models sequentially where each model corrects the errors of the previous one (e.g. AdaBoost, XGBoost).",
                  "• Stacking: Train multiple models and use another model (meta-learner) to combine their predictions."
                ]
              },
              {
                title: "2. Bagging (Bootstrap Aggregating)",
                body: [
                  "Bagging is the foundational technique behind Random Forest. It works by:",
                  "1. Creating multiple bootstrap samples from the original training dataset",
                  "2. Training an independent base learner (Decision Tree) on each bootstrap sample",
                  "3. Aggregating the predictions of all base learners into a final prediction",
                  "Bootstrap Sampling: A bootstrap sample is created by randomly drawing n instances from the training dataset with replacement. On average, each bootstrap sample contains approximately 63.2% of unique training instances. The remaining 36.8% are Out-Of-Bag (OOB) instances.",
                  "Effect of Bagging: Reduces variance without significantly increasing bias, stabilizes predictions, and naturally resists overfitting."
                ]
              },
              {
                title: "3. Random Forest Algorithm",
                body: [
                  "Random Forest builds a large collection of decorrelated Decision Trees using two key sources of randomness:",
                  "1. Bootstrap Sampling — Each tree is trained on a different random bootstrap sample.",
                  "2. Random Feature Selection — At each node split, only a random subset of features is considered.",
                  "These sources of randomness ensure individual trees are diverse and decorrelated, making the ensemble powerful."
                ]
              },
              {
                title: "4. Random Feature Selection",
                body: [
                  "Instead of selecting the best split from all available features, Random Forest selects from a random subset (max_features).",
                  "Default Values:",
                  "• Classification: √p (square root of total features)",
                  "• Regression: p/3 (one-third of total features)",
                  "Why it works: By limiting features at each split, trees are forced to use different features, creating diversity. Diverse trees make different errors, which cancel out when aggregated."
                ]
              },
              {
                title: "5. Evaluation and Features",
                body: [
                  "Classification Final Prediction: Majority voting across all trees. Metrics: Accuracy, Precision, Recall, F1-Score, ROC-AUC.",
                  "Regression Final Prediction: Average of all individual tree predictions. Metrics: MAE, MSE, RMSE, R².",
                  "Out-Of-Bag (OOB) Evaluation: Uses OOB instances to evaluate the tree's performance without a separate validation set.",
                  "Feature Importance: Measures how much each feature contributes to reducing impurity across all trees."
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool (Python, R, or Weka).",
              "Step 2: Select Task Type (Classification or Regression).",
              "Step 3: Load the Dataset (e.g., Heart Disease, House Price).",
              "Step 4: Explore the Dataset.",
              "Step 5: Preprocess the Dataset.",
              "Step 6: Set the Train-Test Split.",
              "Step 7: Configure Initial Parameters.",
              "Step 8: Train the Random Forest.",
              "Step 9: Evaluate the Initial Model.",
              "Step 10: Analyze OOB Score.",
              "Step 11: Visualize Feature Importance.",
              "Step 12: Perform Hyperparameter Tuning.",
              "Step 13: View the Tuning Plots.",
              "Step 14: Compare Random Forest vs Single Decision Tree.",
              "Step 15: Visualize Individual Trees.",
              "Step 16: Record Observations.",
              "Step 17: Attempt Post-Test."
            ],
            simulation: {
              code: "from sklearn.ensemble import RandomForestClassifier\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import accuracy_score\nimport pandas as pd\n\n# Load Data\ndf = pd.read_csv('heart_disease.csv')\nX = df.drop('target', axis=1)\ny = df['target']\n\n# Split\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)\n\n# Train Random Forest\nrf = RandomForestClassifier(n_estimators=100, max_features='sqrt', oob_score=True)\nrf.fit(X_train, y_train)\n\n# Predict & Evaluate\ny_pred = rf.predict(X_test)\nacc = accuracy_score(y_test, y_pred)\n\nprint(f\"Test Accuracy: {acc*100:.2f}%\")\nprint(f\"OOB Score: {rf.oob_score_*100:.2f}%\")",
              steps: [
                { line: 1, annotation: "Import RandomForestClassifier", memory: [], output: "" },
                { line: 8, annotation: "Split features and target", memory: [], output: "" },
                { line: 11, annotation: "Train-test split", memory: [], output: "" },
                { line: 14, annotation: "Initialize Random Forest", memory: [], output: "" },
                { line: 15, annotation: "Fit the model", memory: [], output: "" },
                { line: 18, annotation: "Predict on test set", memory: [], output: "" },
                { line: 21, annotation: "Print scores", memory: [], output: "Test Accuracy: 88.50%\nOOB Score: 85.90%" }
              ]
            },
            pretest: [],
            posttest: []
          }
        }
      ]
    },
    {
      title: "WEEK 7",
      objective: "Implement probabilistic classifiers based on Bayes' theorem.",
      tutorial: "Tutorial 7: Probabilistic Learning",
      labTitle: "Lab 7: Naïve Bayes",
      experiments: [
        {
          id: "ml-w7-1",
          title: "Naïve Bayes Classification",
          desc: "Demonstrate Naïve Bayes Classification algorithm.",
          expected: "Naïve Bayes classifier successfully trained and evaluated on a classification dataset.",
          content: {
            aim: {
              text: "To implement the Naïve Bayes Classification algorithm on a given dataset using Python / R / Weka, to understand the probabilistic foundation of the algorithm based on Bayes' Theorem, to apply Gaussian, Multinomial, and Bernoulli variants of Naïve Bayes to appropriate datasets, to evaluate model performance using standard classification metrics, and to appreciate the role of the conditional independence assumption in enabling efficient probabilistic classification."
            },
            theory: [
              {
                title: "1. Introduction to Probabilistic Learning & Bayes' Theorem",
                body: [
                  "Probabilistic Learning approaches model uncertainty in predictions using probability theory, estimating the probability that an instance belongs to each class.",
                  "Bayes' Theorem provides a framework for updating the probability of a hypothesis (class label) based on observed evidence (feature values).",
                  "Formula: P(C | X) = [P(X | C) × P(C)] / P(X)",
                  "P(C | X): Posterior Probability, P(X | C): Likelihood, P(C): Prior Probability, P(X): Marginal Probability."
                ]
              },
              {
                title: "2. The Naïve Conditional Independence Assumption",
                body: [
                  "Computing P(X | C) is intractable for large feature spaces.",
                  "Naïve Bayes assumes that each feature x_i is conditionally independent of every other feature given the class label C.",
                  "This simplifies the likelihood to: P(X | C) = Π P(x_i | C).",
                  "Classification Rule: ŷ = argmax P(C) × Π P(x_i | C)."
                ]
              },
              {
                title: "3. Variants of Naïve Bayes",
                body: [
                  "Gaussian Naïve Bayes: Used when features are continuous. Assumes normal distribution.",
                  "Multinomial Naïve Bayes: Used when features represent discrete counts (e.g., word counts in text classification).",
                  "Bernoulli Naïve Bayes: Used when features are binary (presence or absence of a feature)."
                ]
              },
              {
                title: "4. Laplace Smoothing",
                body: [
                  "The Zero Probability Problem occurs if a feature value never appears with a class in training; the product of likelihoods becomes zero.",
                  "Laplace Smoothing solves this by adding a small constant α (typically 1) to feature counts.",
                  "Effect: Prevents zero probabilities and slightly adjusts all estimates while preserving order."
                ]
              },
              {
                title: "5. Log Probabilities",
                body: [
                  "Multiplying many small probabilities can cause numerical underflow.",
                  "To avoid this, we work in log space: log P(C | X) ∝ log P(C) + Σ log P(x_i | C).",
                  "Maximizing the log probability is equivalent to maximizing the original probability."
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool (Python, R, or Weka).",
              "Step 2: Select the Naïve Bayes Variant (Gaussian, Multinomial, or Bernoulli).",
              "Step 3: Load the Dataset.",
              "Step 4: Explore the Dataset (Review summaries and distributions).",
              "Step 5: Preprocess the Dataset (Handle missing values, text vectorization).",
              "Step 6: Set the Train-Test Split.",
              "Step 7: Configure Laplace Smoothing (Set Alpha).",
              "Step 8: Train the Naïve Bayes Classifier.",
              "Step 9: View the Probability Tables.",
              "Step 10: Test with a New Instance.",
              "Step 11: Evaluate Model Performance.",
              "Step 12: Compare Naïve Bayes Variants.",
              "Step 13: Tune the Smoothing Parameter.",
              "Step 14: Visualize Decision Boundaries.",
              "Step 15: Record Observations.",
              "Step 16: Attempt Post-Test."
            ],
            simulation: {
              code: "from sklearn.naive_bayes import GaussianNB\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import accuracy_score\nimport pandas as pd\n\n# Load Data\ndf = pd.read_csv('diabetes.csv')\nX = df.drop('Outcome', axis=1)\ny = df['Outcome']\n\n# Train-Test Split\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)\n\n# Initialize and Train Gaussian Naive Bayes\ngnb = GaussianNB()\ngnb.fit(X_train, y_train)\n\n# Predict & Evaluate\ny_pred = gnb.predict(X_test)\nacc = accuracy_score(y_test, y_pred)\n\nprint(f\"Test Accuracy: {acc*100:.2f}%\")",
              steps: [
                { line: 1, annotation: "Import GaussianNB", memory: [], output: "" },
                { line: 8, annotation: "Split features and target", memory: [], output: "" },
                { line: 11, annotation: "Train-test split", memory: [], output: "" },
                { line: 14, annotation: "Initialize GaussianNB", memory: [], output: "" },
                { line: 15, annotation: "Fit the model", memory: [], output: "" },
                { line: 18, annotation: "Predict on test set", memory: [], output: "" },
                { line: 21, annotation: "Print scores", memory: [], output: "Test Accuracy: 76.60%" }
              ]
            },
            pretest: [],
            posttest:[]
          }
        }
      ]
    },
    {
      title: "WEEK 8",
      objective: "Use maximum-margin classifiers and kernel tricks for complex decision boundaries.",
      tutorial: "Tutorial 8: Kernel Methods",
      labTitle: "Lab 8: Support Vector Machines",
      experiments: [
        {
          id: "ml-w8-1",
          title: "SVM Classification",
          desc: "Apply Support Vector Machine (SVM) algorithm for classification.",
          expected: "SVM classifier successfully trained with different kernels (linear, RBF) and evaluated.",
          content: {
            aim: {
              text: "To implement the Support Vector Machine (SVM) algorithm for classification tasks on a given dataset using Python / R / Weka, to understand the concept of maximum margin hyperplane and support vectors, to apply and compare different kernel functions including Linear, Polynomial, and RBF kernels, to tune the regularization parameter C and kernel-specific parameters such as gamma and degree, to visualize the decision boundary and margin, and to evaluate model performance using standard classification metrics."
            },
            theory: [
              {
                title: "1. Introduction to Support Vector Machines",
                body: [
                  "Support Vector Machine (SVM) is a powerful supervised machine learning algorithm primarily used for classification tasks.",
                  "The core idea is to find the optimal decision boundary (hyperplane) that separates data points of different classes with the maximum possible margin.",
                  "Key Strengths: Works well with high-dimensional data, memory efficient as only support vectors are stored, versatile through different kernel functions, robust to overfitting."
                ]
              },
              {
                title: "2. Linear SVM — Hard Margin Classification",
                body: [
                  "A hyperplane in n-dimensional space is defined as: w · x + b = 0.",
                  "Decision Rule: If w · x + b ≥ +1 → Predict Class +1. If w · x + b ≤ −1 → Predict Class −1."
                ]
              },
              {
                title: "3. Margin and Support Vectors",
                body: [
                  "Margin Width Formula: Margin = 2 / ||w||.",
                  "SVM maximizes the margin by minimizing ||w||².",
                  "Support Vectors: The training instances that lie exactly on the margin boundaries. They are the only data points that influence the position and orientation of the decision hyperplane."
                ]
              },
              {
                title: "4. Soft Margin SVM & The Regularization Parameter C",
                body: [
                  "Soft Margin SVM introduces slack variables ξ_i that allow some data points to violate the margin or even be misclassified.",
                  "Parameter C controls the balance between maximizing the margin and minimizing training errors.",
                  "Small C: Wider margin, more misclassifications allowed (underfitting / generalized).",
                  "Large C: Narrow margin, very few misclassifications (overfitting)."
                ]
              },
              {
                title: "5. The Kernel Trick & Kernel Functions",
                body: [
                  "The Kernel Trick explicitly maps data into a higher-dimensional space where it becomes linearly separable, without computing the coordinates explicitly.",
                  "Linear Kernel: K(x, z) = x · z (Best for linearly separable data).",
                  "Polynomial Kernel: K(x, z) = (γ × x · z + r)^d (Creates polynomial boundaries).",
                  "RBF (Gaussian) Kernel: K(x, z) = exp(−γ × ||x − z||²) (Most widely used, creates complex non-linear boundaries. Gamma controls the influence radius of each support vector)."
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool.",
              "Step 2: Load the Dataset.",
              "Step 3: Explore the Dataset.",
              "Step 4: Preprocess the Dataset (Mandatory Feature Scaling).",
              "Step 5: Set the Train-Test Split.",
              "Step 6: Select the Kernel Function.",
              "Step 7: Configure Hyperparameters (C, gamma, degree).",
              "Step 8: Train the SVM Classifier.",
              "Step 9: Visualize the Decision Boundary.",
              "Step 10: Evaluate Model Performance.",
              "Step 11: Perform Hyperparameter Tuning.",
              "Step 12: Compare Kernel Functions.",
              "Step 13: Observe Support Vectors.",
              "Step 14: Perform Grid Search (Optional).",
              "Step 15: Record Observations.",
              "Step 16: Attempt Post-Test."
            ],
            simulation: {
              code: "from sklearn.svm import SVC\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.metrics import accuracy_score\nimport pandas as pd\n\n# Load Data\ndf = pd.read_csv('make_moons.csv')\nX = df[['Feature1', 'Feature2']]\ny = df['Target']\n\n# Train-Test Split\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)\n\n# Feature Scaling\nscaler = StandardScaler()\nX_train_scaled = scaler.fit_transform(X_train)\nX_test_scaled = scaler.transform(X_test)\n\n# Initialize and Train SVM with RBF Kernel\nsvm = SVC(kernel='rbf', C=10.0, gamma=0.5)\nsvm.fit(X_train_scaled, y_train)\n\n# Predict & Evaluate\ny_pred = svm.predict(X_test_scaled)\nacc = accuracy_score(y_test, y_pred)\n\nprint(f\"Test Accuracy: {acc*100:.2f}%\")",
              steps: [
                { line: 1, annotation: "Import SVC and utilities", memory: [], output: "" },
                { line: 9, annotation: "Load and split data", memory: [], output: "" },
                { line: 14, annotation: "Scale features (Standardization)", memory: [], output: "" },
                { line: 19, annotation: "Initialize SVC with RBF kernel", memory: [], output: "" },
                { line: 20, annotation: "Fit the model", memory: [], output: "" },
                { line: 23, annotation: "Predict on test set", memory: [], output: "" },
                { line: 26, annotation: "Print score", memory: [], output: "Test Accuracy: 98.50%" }
              ]
            },
            pretest: [],
            posttest: []
          }
        }
      ]
    },
    {
      title: "WEEK 9",
      objective: "Model the linear relationship between independent and dependent variables.",
      tutorial: "Tutorial 9: Linear Regression",
      labTitle: "Lab 9: Simple Linear Regression",
      experiments: [
        {
          id: "ml-w9-1",
          title: "Simple Linear Regression",
          desc: "Demonstrate Simple Linear Regression algorithm for a regression problem.",
          expected: "Linear Regression model trained, best-fit line plotted, and performance evaluated using R-squared.",
          content: {
            aim: {
              text: "To implement Simple Linear Regression on a given dataset using Python / R / Weka, to estimate the regression coefficients β₀ (intercept) and β₁ (slope) using the Ordinary Least Squares method, to visualize the regression line fitted to the data, to evaluate the model using standard regression metrics such as MAE, MSE, RMSE, and R² Score, to analyze residuals to validate regression assumptions, and to understand the linear relationship between a single independent variable and a continuous dependent variable."
            },
            theory: [
              {
                title: "1. Introduction to Linear Regression",
                body: [
                  "Linear Regression models the relationship between one or more independent variables (predictors) and a continuous dependent variable (target) by fitting a linear equation to the observed data.",
                  "Simple Linear Regression involves one independent variable predicting one dependent variable."
                ]
              },
              {
                title: "2. Simple Linear Regression Model",
                body: [
                  "The Regression Equation: ŷ = β₀ + β₁x",
                  "Where: ŷ = predicted value of the dependent variable, x = independent variable, β₀ = intercept, β₁ = slope.",
                  "Intercept β₀: The predicted value of y when x = 0.",
                  "Slope β₁: For every one-unit increase in x, y changes by β₁ units."
                ]
              },
              {
                title: "3. Ordinary Least Squares (OLS) Estimation",
                body: [
                  "OLS minimizes the Sum of Squared Residuals (SSR) — the sum of the squared differences between actual and predicted values.",
                  "Residual: e_i = y_i − ŷ_i",
                  "Closed-Form OLS Solution: β₁ = Σ (x_i − x̄)(y_i − ȳ) / Σ (x_i − x̄)² and β₀ = ȳ − β₁ × x̄."
                ]
              },
              {
                title: "4. Decomposition of Variance",
                body: [
                  "Total Sum of Squares (SST): Total variation in the observed y values.",
                  "Regression Sum of Squares (SSReg): Variation in y explained by the regression model.",
                  "Residual Sum of Squares (SSRes): Variation in y NOT explained by the model.",
                  "SST = SSReg + SSRes."
                ]
              },
              {
                title: "5. Evaluation Metrics & Assumptions",
                body: [
                  "Metrics: MAE, MSE, RMSE, R² Score, Pearson Correlation Coefficient (r).",
                  "Assumptions: Linearity, Independence (residuals), Homoscedasticity (constant variance of residuals), Normality of Residuals, No Outliers.",
                  "Residual analysis involves viewing Residuals vs Fitted Values, Q-Q Plot, Histogram, and Residuals vs Index."
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool.",
              "Step 2: Load the Dataset.",
              "Step 3: Explore the Dataset.",
              "Step 4: Check the Linearity Assumption.",
              "Step 5: Set the Train-Test Split.",
              "Step 6: Compute OLS Coefficients Manually.",
              "Step 7: Train the Simple Linear Regression Model.",
              "Step 8: Visualize the Regression Line.",
              "Step 9: Make Predictions.",
              "Step 10: Evaluate Model Performance.",
              "Step 11: Perform Residual Analysis.",
              "Step 12: View the Variance Decomposition.",
              "Step 13: Experiment with Different Datasets.",
              "Step 14: Observe the Effect of Outliers.",
              "Step 15: Record Observations.",
              "Step 16: Attempt Post-Test."
            ],
            simulation: {
              code: "import pandas as pd\nimport numpy as np\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.metrics import mean_squared_error, r2_score\n\n# Load Data\ndf = pd.DataFrame({'YearsExperience': [1,2,3,4,5], 'Salary': [40000, 45000, 50000, 60000, 65000]})\nX = df[['YearsExperience']]\ny = df['Salary']\n\n# Train-Test Split\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)\n\n# Train Linear Regression\nmodel = LinearRegression()\nmodel.fit(X_train, y_train)\n\n# Predict & Evaluate\ny_pred = model.predict(X_test)\nrmse = np.sqrt(mean_squared_error(y_test, y_pred))\nr2 = r2_score(y_test, y_pred)\n\nprint(f\"Intercept: {model.intercept_:.2f}\")\nprint(f\"Slope: {model.coef_[0]:.2f}\")\nprint(f\"RMSE: {rmse:.2f}\")\nprint(f\"R2 Score: {r2:.2f}\")",
              steps: [
                { line: 1, annotation: "Import libraries", memory: [], output: "" },
                { line: 8, annotation: "Load dataset", memory: [], output: "" },
                { line: 12, annotation: "Train-test split", memory: [], output: "" },
                { line: 15, annotation: "Initialize LinearRegression", memory: [], output: "" },
                { line: 16, annotation: "Fit the model", memory: [], output: "" },
                { line: 19, annotation: "Make predictions", memory: [], output: "" },
                { line: 20, annotation: "Calculate metrics", memory: [], output: "" },
                { line: 24, annotation: "Print coefficients and metrics", memory: [], output: "Intercept: 33500.00\nSlope: 6500.00\nRMSE: 2500.00\nR2 Score: 0.90" }
              ]
            },
            pretest: [],
            posttest: []
          }
        }
      ]
    },
    {
      title: "WEEK 10",
      objective: "Apply generalized linear models for binary classification tasks.",
      tutorial: "Tutorial 10: Linear Classification",
      labTitle: "Lab 10: Logistic Regression",
      experiments: [
        {
          id: "ml-w10-1",
          title: "Logistic Regression Classification",
          desc: "Apply Logistic Regression algorithm for a classification problem.",
          expected: "Logistic Regression model successfully trained, decision boundary evaluated, and accuracy reported.",
          content: {
            aim: {
              text: "To implement the Logistic Regression algorithm for a binary classification task on a given dataset using Python / R / Weka, to understand the mathematical foundation of the Sigmoid function and the concept of log-odds, to train the model using gradient descent optimization, to evaluate model performance using standard classification metrics including the Confusion Matrix, Accuracy, Precision, Recall, F1-Score, ROC-AUC, and Log Loss, to interpret the model coefficients, to tune the decision threshold, and to apply regularization techniques to improve model generalization."
            },
            theory: [
              {
                title: "1. Introduction to Logistic Regression",
                body: [
                  "Logistic Regression is a supervised machine learning algorithm used for binary classification tasks.",
                  "It extends the idea of Simple Linear Regression by applying a non-linear transformation (the Sigmoid function) to the linear combination of features, squashing the output into the range [0, 1], which can be interpreted as a class probability."
                ]
              },
              {
                title: "2. The Logistic Regression Model",
                body: [
                  "Linear Combination: z = β₀ + β₁x₁ + ... + βₙxₙ",
                  "Apply Sigmoid Function: σ(z) = 1 / (1 + e⁻ᶻ)",
                  "Interpret as Probability: P(y = 1 | x) = σ(z)",
                  "Apply Decision Threshold: ŷ = 1 if P(y = 1 | x) ≥ 0.5, else 0"
                ]
              },
              {
                title: "3. Log-Odds and the Logit Function",
                body: [
                  "Logistic Regression models the log-odds (logit) of the probability of the positive class as a linear function of the features.",
                  "Log-Odds (Logit): log[P(y = 1) / (1 − P(y = 1))] = z = β₀ + β₁x₁ + ... + βₙxₙ",
                  "Odds Ratio: exp(βⱼ) gives the multiplicative change in the odds of Class 1 for a one-unit increase in feature xⱼ."
                ]
              },
              {
                title: "4. Cost Function — Binary Cross-Entropy Loss",
                body: [
                  "Binary Cross-Entropy Loss (Log Loss) Formula: J(β) = −(1/n) × Σ [yᵢ × log(ŷᵢ) + (1 − yᵢ) × log(1 − ŷᵢ)]",
                  "It heavily penalizes confident wrong predictions, encouraging well-calibrated probabilities."
                ]
              },
              {
                title: "5. Regularization in Logistic Regression",
                body: [
                  "L2 Regularization (Ridge): Adds the sum of squared coefficients as a penalty. Shrinks coefficients toward zero.",
                  "L1 Regularization (Lasso): Adds the sum of absolute values of coefficients. Performs automatic feature selection by shrinking some to zero.",
                  "C Parameter: Inverse of regularization strength (smaller C means stronger regularization)."
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool.",
              "Step 2: Load the Dataset.",
              "Step 3: Explore the Dataset.",
              "Step 4: Preprocess the Dataset (Handle missing values, Scale features).",
              "Step 5: Set the Train-Test Split.",
              "Step 6: Configure Regularization (L1/L2 and C parameter).",
              "Step 7: Configure Solver and Iterations.",
              "Step 8: Train the Logistic Regression Model.",
              "Step 9: View Model Coefficients.",
              "Step 10: Evaluate Model Performance.",
              "Step 11: Visualize the Decision Boundary.",
              "Step 12: Tune the Decision Threshold.",
              "Step 13: View the Sigmoid Function Plot.",
              "Step 14: Compare Regularization Settings.",
              "Step 15: View the Learning Curve.",
              "Step 16: Record Observations.",
              "Step 17: Attempt Post-Test."
            ],
            simulation: {
              code: "from sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.metrics import accuracy_score, log_loss\nimport pandas as pd\n\n# Load Data\ndf = pd.read_csv('diabetes.csv')\nX = df.drop('Outcome', axis=1)\ny = df['Outcome']\n\n# Train-Test Split\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)\n\n# Feature Scaling\nscaler = StandardScaler()\nX_train_scaled = scaler.fit_transform(X_train)\nX_test_scaled = scaler.transform(X_test)\n\n# Initialize and Train Logistic Regression\nlog_reg = LogisticRegression(C=1.0, penalty='l2')\nlog_reg.fit(X_train_scaled, y_train)\n\n# Predict & Evaluate\ny_pred = log_reg.predict(X_test_scaled)\ny_prob = log_reg.predict_proba(X_test_scaled)[:, 1]\nacc = accuracy_score(y_test, y_pred)\nloss = log_loss(y_test, y_prob)\n\nprint(f\"Test Accuracy: {acc*100:.2f}%\")\nprint(f\"Log Loss: {loss:.4f}\")",
              steps: [
                { line: 1, annotation: "Import LogisticRegression", memory: [], output: "" },
                { line: 9, annotation: "Load and split features and target", memory: [], output: "" },
                { line: 14, annotation: "Standardize features", memory: [], output: "" },
                { line: 19, annotation: "Initialize Logistic Regression", memory: [], output: "" },
                { line: 20, annotation: "Fit the model", memory: [], output: "" },
                { line: 23, annotation: "Predict classes and probabilities", memory: [], output: "" },
                { line: 28, annotation: "Print metrics", memory: [], output: "Test Accuracy: 77.92%\nLog Loss: 0.4983" }
              ]
            },
            pretest: [],
            posttest: []
          }
        }
      ]
    },
    {
      title: "WEEK 11",
      objective: "Understand artificial neural networks and backpropagation.",
      tutorial: "Tutorial 11: Neural Networks",
      labTitle: "Lab 11: Multi-layer Perceptron",
      experiments: [
        {
          id: "ml-w11-1",
          title: "MLP Classifier",
          desc: "Demonstrate Multi-layer Perceptron (MLP) algorithm for a classification problem.",
          expected: "MLP neural network trained, loss curve plotted, and classification metrics evaluated.",
          content: {
            aim: {
              text: "To implement the Multi-layer Perceptron (MLP) algorithm for a classification task on a given dataset using Python / R / Weka, to understand the architecture of a feedforward neural network including input layers, hidden layers, and output layers, to study the role of activation functions, to understand the forward propagation and backpropagation mechanisms, to train the MLP using gradient descent optimization, to evaluate model performance using standard classification metrics, and to analyze the effect of key hyperparameters such as the number of hidden layers, number of neurons, learning rate, and activation function on model performance."
            },
            theory: [
              {
                title: "1. Introduction to Artificial Neural Networks",
                body: [
                  "Artificial Neural Networks (ANNs) are computational models inspired by biological neural networks.",
                  "They consist of artificial neurons (nodes) organized in layers that process input data to produce an output.",
                  "ANNs can model highly complex non-linear decision boundaries and form the foundation of deep learning architectures."
                ]
              },
              {
                title: "2. Multi-layer Perceptron (MLP) Architecture",
                body: [
                  "Input Layer: Receives raw input features. Number of neurons = Number of input features.",
                  "Hidden Layer(s): Intermediate layers. Each neuron receives inputs from all neurons in the previous layer (fully connected). Applies a weighted sum followed by a non-linear activation function.",
                  "Output Layer: Produces final prediction. 1 neuron with Sigmoid for binary classification, or k neurons with Softmax for multi-class classification."
                ]
              },
              {
                title: "3. Activation Functions",
                body: [
                  "Sigmoid: Smooth, squashes output between 0 and 1. Suffers from vanishing gradient. Best for output layer in binary classification.",
                  "ReLU (Rectified Linear Unit): max(0, z). Computationally efficient, prevents vanishing gradient for positive values. Most widely used for hidden layers.",
                  "Softmax: Converts raw output scores into a probability distribution over all classes. Used in the output layer for multi-class classification."
                ]
              },
              {
                title: "4. Forward Propagation & Backpropagation",
                body: [
                  "Forward Propagation: Passing input data through the network layer by layer to compute predicted output and loss.",
                  "Backpropagation (Backward Propagation of Errors): Computes the gradient of the loss function with respect to every weight in the network using the Chain Rule, propagating gradients backward from output to input.",
                  "Optimization: Weights are updated iteratively using optimizers like Stochastic Gradient Descent (SGD) or Adam (Adaptive Moment Estimation)."
                ]
              },
              {
                title: "5. Key Hyperparameters & Regularization",
                body: [
                  "Number of Hidden Layers / Neurons: Controls network depth and width (capacity).",
                  "Learning Rate (α): Step size of weight updates.",
                  "Dropout: Randomly deactivates a fraction of neurons during training to prevent overfitting.",
                  "Early Stopping: Stops training when validation loss begins to increase, preventing overfitting."
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool (Python, R, Weka).",
              "Step 2: Load the Dataset.",
              "Step 3: Explore the Dataset.",
              "Step 4: Preprocess the Dataset (Mandatory Feature Scaling).",
              "Step 5: Set the Train-Validation-Test Split.",
              "Step 6: Design the MLP Architecture (Set number of hidden layers and neurons per layer).",
              "Step 7: Configure Hyperparameters (Activation function, Optimizer, Learning Rate).",
              "Step 8: Set Regularization (Dropout rate, Early Stopping).",
              "Step 9: Train the MLP Classifier.",
              "Step 10: View the Learning Curve (Training vs Validation Loss).",
              "Step 11: Evaluate Model Performance (Accuracy, Precision, Recall, F1-Score).",
              "Step 12: Visualize the Decision Boundary (for 2D data).",
              "Step 13: Compare Different Architectures.",
              "Step 14: Record Observations.",
              "Step 15: Attempt Post-Test."
            ],
            simulation: {
              code: "from sklearn.neural_network import MLPClassifier\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.metrics import accuracy_score\nimport pandas as pd\n\n# Load Data\ndf = pd.read_csv('data.csv')\nX = df.drop('Target', axis=1)\ny = df['Target']\n\n# Train-Test Split\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)\n\n# Feature Scaling\nscaler = StandardScaler()\nX_train_scaled = scaler.fit_transform(X_train)\nX_test_scaled = scaler.transform(X_test)\n\n# Initialize and Train MLP\nmlp = MLPClassifier(hidden_layer_sizes=(64, 32), activation='relu', solver='adam', max_iter=500)\nmlp.fit(X_train_scaled, y_train)\n\n# Predict & Evaluate\ny_pred = mlp.predict(X_test_scaled)\nacc = accuracy_score(y_test, y_pred)\n\nprint(f\"Test Accuracy: {acc*100:.2f}%\")",
              steps: [
                { line: 1, annotation: "Import MLPClassifier", memory: [], output: "" },
                { line: 9, annotation: "Load and split data", memory: [], output: "" },
                { line: 14, annotation: "Standardize features (Crucial for MLP)", memory: [], output: "" },
                { line: 19, annotation: "Initialize MLP with 2 hidden layers (64, 32 neurons)", memory: [], output: "" },
                { line: 20, annotation: "Fit the model (Backpropagation)", memory: [], output: "" },
                { line: 23, annotation: "Predict on test set", memory: [], output: "" },
                { line: 26, annotation: "Print accuracy", memory: [], output: "Test Accuracy: 92.50%" }
              ]
            },
            pretest: [],
            posttest: []
          }
        }
      ]
    },
    {
      title: "WEEK 12",
      objective: "Perform unsupervised learning by partitioning data into K distinct clusters.",
      tutorial: "Tutorial 12: Partition-Based Clustering",
      labTitle: "Lab 12: K-Means Clustering",
      experiments: [
        {
          id: "ml-w12-1",
          title: "K-Means and K-Parameter Tuning",
          desc: "Implement the K-Means algorithm and apply it to the selected dataset. Evaluate performance by measuring the sum of the Euclidean distance of each example from its class center. Test the performance of the algorithm as a function of the parameter K.",
          expected: "K-Means clustering applied, Elbow method used to determine optimal K, and clusters visualized.",
          content: {
            aim: {
              text: "To implement the K-Means Clustering algorithm for an unsupervised learning task on a given dataset using Python, to understand the iterative centroid update process of K-Means, to visualize cluster formation and convergence step by step, to study the effect of the K parameter on clustering quality using the Elbow Method and Silhouette Score, to evaluate clustering performance using internal validation metrics, to understand the sensitivity of K-Means to initialization and explore K-Means++ initialization as a remedy, and to analyze the practical limitations of K-Means including sensitivity to outliers, assumption of spherical clusters, and the impact of feature scaling on clustering results."
            },
            theory: [
              {
                title: "1. Introduction to Clustering",
                body: [
                  "Clustering is a fundamental unsupervised learning technique that groups a set of data points into subsets called clusters such that points within the same cluster are more similar to each other than to points in other clusters. Unlike supervised learning, clustering operates without class labels — the algorithm discovers structure purely from the distribution of data.",
                  "Clustering is used across a wide range of real-world applications including customer segmentation in retail, document grouping in natural language processing, image compression, anomaly detection in cybersecurity, gene expression analysis in bioinformatics, and city planning.",
                  "Key Characteristics of Clustering:",
                  "• No labeled training data required — purely data-driven structure discovery",
                  "• Results depend heavily on the choice of distance metric and algorithm",
                  "• Evaluation is inherently more difficult than supervised learning due to absence of ground truth",
                  "• Multiple valid clusterings of the same data may exist depending on the objective"
                ]
              },
              {
                title: "2. Types of Clustering Algorithms",
                body: [
                  "• Partition-Based (e.g. K-Means, K-Medoids): Divide data into K non-overlapping clusters",
                  "• Hierarchical (e.g. Agglomerative, Divisive): Build a tree of nested clusters (dendrogram)",
                  "• Density-Based (e.g. DBSCAN, OPTICS): Group points in dense regions, mark sparse points as noise",
                  "• Model-Based (e.g. Gaussian Mixture Models): Assume data generated from mixture of probability distributions",
                  "• Grid-Based (e.g. STING, CLIQUE): Partition feature space into grid cells"
                ]
              },
              {
                title: "3. K-Means Clustering Algorithm",
                body: [
                  "K-Means partitions n data points into K non-overlapping clusters by iteratively assigning each point to its nearest centroid and updating centroids based on the mean of assigned points.",
                  "3.1 Formal Objective Function",
                  "K-Means minimizes the Within-Cluster Sum of Squares (WCSS) also called Inertia: WCSS = Σₖ Σ_{x ∈ Cₖ} ||x − μₖ||²",
                  "3.2 Step-by-Step Algorithm",
                  "Step 1 — Initialization: Choose K initial centroids.",
                  "Step 2 — Assignment Step: Assign each data point to the nearest centroid based on Euclidean distance.",
                  "Step 3 — Update Step: Recompute each centroid as the mean of all points assigned to that cluster.",
                  "Step 4 — Convergence Check: Repeat Steps 2 and 3 until centroids do not change, max iterations reached, or WCSS change falls below threshold.",
                  "3.3 Convergence Guarantee",
                  "K-Means is guaranteed to converge because WCSS strictly decreases or stays the same, but it may converge to a local minimum depending on initialization."
                ]
              },
              {
                title: "4. Distance Metrics in K-Means",
                body: [
                  "• Euclidean: √(Σ(xᵢ − yᵢ)²) - Best for continuous numerical features, isotropic clusters",
                  "• Manhattan: Σ|xᵢ − yᵢ| - Best when features have outliers, city-block geometry",
                  "• Cosine: 1 − (x·y / ||x||·||y||) - Best for text data, high-dimensional sparse data",
                  "Standard K-Means uses Euclidean distance exclusively. K-Medoids (PAM) generalizes to other metrics."
                ]
              },
              {
                title: "5. K-Means++ Initialization",
                body: [
                  "Standard random initialization can place multiple initial centroids in the same dense region causing poor convergence. K-Means++ addresses this by spreading initial centroids far apart.",
                  "Effect of K-Means++:",
                  "Produces better initial centroids that are spread across the data",
                  "Converges faster and to better solutions on average",
                  "Reduces the number of iterations required for convergence",
                  "Default initialization in scikit-learn's KMeans (init='k-means++')"
                ]
              },
              {
                title: "6. Determining the Optimal K",
                body: [
                  "6.1 Elbow Method",
                  "Run K-Means for K = 1, 2, ..., 10 and compute WCSS. Plot WCSS against K. The optimal K is at the elbow point where the curve bends sharply.",
                  "6.2 Silhouette Score",
                  "Measures how well each point fits its assigned cluster compared to neighboring clusters. Range is −1 to +1. The optimal K maximizes the average Silhouette Score.",
                  "6.3 Gap Statistic",
                  "Compares WCSS to expected WCSS under a null reference distribution.",
                  "6.4 Davies-Bouldin Index",
                  "Measures the average similarity between each cluster and its most similar cluster. Lower is better."
                ]
              },
              {
                title: "7. Feature Scaling in K-Means",
                body: [
                  "K-Means uses Euclidean distance which is extremely sensitive to the scale of features. A feature with large numeric range will dominate distance calculations.",
                  "Mandatory preprocessing before K-Means:",
                  "• Standardization (Z-Score Normalization)",
                  "• Min-Max Normalization",
                  "Rule: Always apply feature scaling before K-Means."
                ]
              },
              {
                title: "8. Limitations of K-Means",
                body: [
                  "• Must Specify K in Advance: Wrong K produces meaningless clusters.",
                  "• Sensitive to Initialization: Different random initializations can produce different final clusters.",
                  "• Assumes Spherical Equal-Sized Clusters: Performs poorly on elongated clusters, ring-shaped clusters, or clusters of very different sizes and densities.",
                  "• Sensitive to Outliers: Centroids are computed as means. A single extreme outlier can significantly shift a centroid.",
                  "• Converges to Local Minimum: Not guaranteed to find the global minimum of WCSS."
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool. Choose your preferred programming environment.",
              "Step 2: Load the Dataset.",
              "Step 3: Explore the Dataset.",
              "Step 4: Preprocess the Dataset (Apply Feature Scaling).",
              "Step 5: Select K-Means Parameters (Set K, Initialization method, n_init, max_iter).",
              "Step 6: Run K-Means Clustering.",
              "Step 7: Perform K-Parameter Tuning using Elbow Method.",
              "Step 8: Perform K-Parameter Tuning using Silhouette Score.",
              "Step 9: Compare Elbow and Silhouette Recommendations.",
              "Step 10: Visualize Clusters.",
              "Step 11: Step Through K-Means Iterations.",
              "Step 12: Evaluate Clustering Quality.",
              "Step 13: Analyze Sensitivity to Initialization.",
              "Step 14: Demonstrate K-Means Limitations (e.g. Generated Moons dataset).",
              "Step 15: Experiment with Different K Values.",
              "Step 16: Record Observations.",
              "Step 17: Attempt Post-Test."
            ],
            simulation: {
              code: "from sklearn.cluster import KMeans\nfrom sklearn.metrics import silhouette_score\nimport pandas as pd\nimport numpy as np\n\n# Load Dataset\ndf = pd.DataFrame({'X': [1.2, 1.3, 5.1, 5.3, 9.1, 9.2], 'Y': [1.1, 1.2, 5.0, 5.2, 9.0, 9.3]})\n\n# Initialize and Train K-Means\nkmeans = KMeans(n_clusters=3, init='k-means++', n_init=10, random_state=42)\nkmeans.fit(df)\n\n# Evaluate\nlabels = kmeans.labels_\nsil_score = silhouette_score(df, labels)\nprint(f\"Silhouette Score: {sil_score:.3f}\")",
              steps: [
                { line: 1, annotation: "Import KMeans and metrics", memory: [], output: "" },
                { line: 7, annotation: "Load Features", memory: [{variable: "df", type: "DataFrame", value: "shape (6, 2)"}], output: "" },
                { line: 10, annotation: "Initialize K-Means Classifier", memory: [{variable: "kmeans", type: "KMeans", value: "n_clusters=3"}], output: "" },
                { line: 11, annotation: "Train the model", memory: [{variable: "kmeans", type: "KMeans", value: "Fitted"}], output: "" },
                { line: 14, annotation: "Get cluster labels", memory: [{variable: "labels", type: "ndarray", value: "[1, 1, 0, 0, 2, 2]"}], output: "" },
                { line: 15, annotation: "Calculate Silhouette Score", memory: [], output: "" },
                { line: 16, annotation: "Print final evaluation", memory: [], output: "Silhouette Score: 0.966" }
              ]
            },
            pretest: [],
            posttest: []
          }
        }
      ]
    },
    {
      title: "WEEK 13",
      objective: "Implement soft clustering where data points can belong to multiple clusters with varying degrees of membership.",
      tutorial: "Tutorial 13: Fuzzy Clustering",
      labTitle: "Lab 13: Fuzzy C-Means",
      experiments: [
        {
          id: "ml-w13-1",
          title: "Fuzzy C-Means Clustering",
          desc: "Demonstrate the use of Fuzzy C-Means Clustering.",
          expected: "Fuzzy C-Means applied, membership matrix analyzed, and soft clusters visualized.",
          content: {
            aim: {
              text: "To implement the Fuzzy C-Means (FCM) clustering algorithm for a soft unsupervised learning task on a given dataset using Python, to understand how FCM generalizes K-Means by assigning partial membership degrees to each data point across all clusters simultaneously, to study the role of the fuzziness parameter m on membership softness and cluster overlap, to visualize membership degree distributions and fuzzy cluster boundaries, to evaluate soft clustering quality using the Partition Coefficient and Partition Entropy metrics, to perform C-parameter tuning using adapted Elbow and Silhouette methods, to compare FCM results with hard K-Means clustering on the same dataset, and to understand the practical advantages of soft clustering for ambiguous and overlapping real-world data distributions."
            },
            theory: [
              {
                title: "1. Introduction to Fuzzy Logic and Soft Clustering",
                body: [
                  "Classical set theory assigns each element a binary membership — it either belongs to a set (1) or it does not (0). Fuzzy Set Theory introduced by Lotfi Zadeh in 1965 generalizes this by allowing partial membership — an element can belong to a set with any degree between 0 and 1. This mirrors the inherent ambiguity in real-world categories where boundaries are rarely sharp.",
                  "In the context of clustering, hard clustering algorithms like K-Means enforce crisp exclusive assignments — every data point belongs to exactly one cluster. This is problematic when: Data points lie near cluster boundaries and could reasonably belong to multiple clusters, Clusters naturally overlap in feature space, The underlying data generating process is genuinely fuzzy or probabilistic, Forcing binary assignments discards important information about ambiguity.",
                  "Soft clustering addresses these limitations by allowing each data point to simultaneously belong to multiple clusters with varying degrees of membership. Fuzzy C-Means is the most widely used soft clustering algorithm."
                ]
              },
              {
                title: "2. Fuzzy Set Theory Foundations",
                body: [
                  "A fuzzy set A in universe U is characterized by a membership function: μ_A: U → [0, 1]. Where μ_A(x) represents the degree of membership of element x in set A.",
                  "μ_A(x) = 1.0 : x fully belongs to A",
                  "μ_A(x) = 0.5 : x has equal partial membership in A",
                  "μ_A(x) = 0.0 : x does not belong to A",
                  "0 < μ_A(x) < 1 : x partially belongs to A",
                  "In Fuzzy C-Means each cluster is a fuzzy set and each data point has a membership degree to every cluster."
                ]
              },
              {
                title: "3. Fuzzy C-Means Algorithm",
                body: [
                  "Fuzzy C-Means (FCM) was developed by Dunn (1973) and improved by Bezdek (1981). It generalizes K-Means by replacing binary cluster assignments with continuous membership degrees.",
                  "3.1 Formal Objective Function",
                  "FCM minimizes the weighted within-cluster sum of squared distances: J_m = Σᵢ₌₁ⁿ Σₖ₌₁ᶜ (uᵢₖ)ᵐ × ||xᵢ − vₖ||²",
                  "Subject to the constraint: Σₖ₌₁ᶜ uᵢₖ = 1 for all i (memberships sum to 1 for each point).",
                  "3.2 The Fuzziness Parameter m",
                  "The parameter m controls how fuzzy the clustering is:",
                  "• m = 1: Hard clustering — memberships become binary (0 or 1), equivalent to K-Means",
                  "• m = 2: Standard fuzzy clustering — default and most commonly used value",
                  "• m → ∞: Maximum fuzziness — all memberships converge to 1/C for every point",
                  "Higher m causes the membership values to be more equal across clusters.",
                  "3.3 Step-by-Step FCM Algorithm",
                  "Step 1 — Initialize Membership Matrix U: Create an n × C membership matrix U where uᵢₖ is the membership of point i in cluster k.",
                  "Step 2 — Compute Cluster Centroids: For each cluster k compute the fuzzy weighted centroid.",
                  "Step 3 — Update Membership Matrix: Recompute memberships based on distance ratios.",
                  "Step 4 — Check Convergence: Compute maximum change in membership matrix ΔU. If ΔU < ε stop. Otherwise go to Step 2.",
                  "Step 5 — Defuzzification: Assign each point to the cluster with highest membership."
                ]
              },
              {
                title: "4. Membership Degree Interpretation",
                body: [
                  "The membership matrix U provides rich information about data structure:",
                  "• u = [0.95, 0.03, 0.02]: Point strongly belongs to Cluster 1 — unambiguous assignment",
                  "• u = [0.51, 0.47, 0.02]: Point lies on the boundary between Clusters 1 and 2 — genuinely ambiguous",
                  "• u = [0.34, 0.33, 0.33]: Point is equidistant from all centroids — maximum uncertainty",
                  "Points with high maximum membership are core cluster members. Points with distributed membership are boundary or overlapping points."
                ]
              },
              {
                title: "5. FCM vs K-Means",
                body: [
                  "• Assignment Type: K-Means uses crisp assignment, FCM uses fuzzy partial membership.",
                  "• Objective Function: K-Means minimizes WCSS, FCM minimizes weighted distances J_m.",
                  "• Membership Values: K-Means uses binary 0 or 1, FCM uses continuous [0, 1].",
                  "• Overlapping Clusters: K-Means cannot represent overlap, FCM naturally handles overlap.",
                  "• Parameters: K-Means needs K, FCM needs C, m, ε.",
                  "• Computational Cost: FCM is O(n × C² × d × i), which is more expensive than K-Means."
                ]
              },
              {
                title: "6. Evaluation Metrics for Fuzzy Clustering",
                body: [
                  "6.1 Partition Coefficient (PC)",
                  "PC = (1/n) × Σᵢ Σₖ (uᵢₖ)². Range is 1/C to 1. Higher PC indicates crisper more well-defined clusters.",
                  "6.2 Partition Entropy (PE)",
                  "PE = −(1/n) × Σᵢ Σₖ uᵢₖ × log(uᵢₖ). Range is 0 to log(C). Lower PE indicates crisper clusters.",
                  "6.3 Modified Partition Coefficient (MPC)",
                  "MPC corrects for the monotonic bias of PC making it more reliable for comparing solutions with different C values.",
                  "6.4 Xie-Beni Index (XB)",
                  "XB = J_m / (n × min_{k≠j} ||vₖ−vⱼ||²). Lower XB indicates better clustering — compact clusters well separated from each other."
                ]
              },
              {
                title: "7. Choosing Optimal C in FCM",
                body: [
                  "• Adapted Elbow Method: Plot J_m against C. Find elbow point.",
                  "• PC and PE: Optimal C maximizes PC and minimizes PE.",
                  "• MPC: Optimal C maximizes MPC.",
                  "• Xie-Beni Index: Optimal C minimizes XB."
                ]
              },
              {
                title: "8. Effect of Fuzziness Parameter m",
                body: [
                  "• m = 1.0: Hard clustering — identical to K-Means.",
                  "• m = 2.0: Standard FCM — balanced fuzziness, recommended starting point.",
                  "• m = 3.0: High fuzziness — memberships spread across clusters, for highly overlapping data.",
                  "Practical recommendation: Start with m = 2.0. Increase m if data has significant cluster overlap."
                ]
              },
              {
                title: "9. Visualization of FCM Results",
                body: [
                  "• Membership Heatmap: Matrix showing uᵢₖ for all n points across all C clusters.",
                  "• Fuzzy Cluster Boundary Plot: Point color is blended from C cluster colors proportional to membership values.",
                  "• Ternary Plot (C=3): Each point plotted at barycentric coordinates (u₁, u₂, u₃)."
                ]
              },
              {
                title: "10. Practical FCM in Python",
                body: [
                  "FCM is available in the scikit-fuzzy library: skfuzzy.cluster.cmeans",
                  "Key parameters: data (transposed), c (number of clusters), m (fuzzifier), error (tolerance), maxiter.",
                  "Key outputs: cntr (centroids), u (membership matrix), jm (objective function history)."
                ]
              },
              {
                title: "11. Advantages and Disadvantages of FCM",
                body: [
                  "Advantages:",
                  "• Naturally handles overlapping clusters.",
                  "• Provides richer output (full membership matrix).",
                  "• Better suited for data with gradual transitions.",
                  "Disadvantages:",
                  "• Computationally more expensive than K-Means.",
                  "• Requires specifying C and m in advance.",
                  "• Sensitive to initialization and outliers.",
                  "• Assumes clusters are roughly spherical like K-Means."
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool (Python with scikit-fuzzy).",
              "Step 2: Load the Dataset (e.g., Iris or Overlapping Blobs).",
              "Step 3: Explore the Dataset.",
              "Step 4: Preprocess the Dataset (Apply Feature Scaling).",
              "Step 5: Set FCM Parameters (C, m, error, maxiter).",
              "Step 6: Run Fuzzy C-Means and observe iteration animation.",
              "Step 7: Explore the Membership Matrix Heatmap.",
              "Step 8: Visualize Fuzzy Cluster Boundaries with blended colors.",
              "Step 9: Tune the C Parameter using PC, PE, MPC, and XB.",
              "Step 10: Explore Effect of Fuzziness Parameter m.",
              "Step 11: Compare FCM with K-Means (soft vs hard assignments).",
              "Step 12: View Ternary Plot (for C=3).",
              "Step 13: Evaluate Clustering Quality metrics.",
              "Step 14: Experiment with Overlapping Data.",
              "Step 15: Record Observations.",
              "Step 16: Attempt Post-Test."
            ],
            simulation: {
              code: "import skfuzzy as fuzz\nimport numpy as np\nimport pandas as pd\n\n# Load Data\ndata = pd.DataFrame({'X': [1.0, 1.2, 5.0, 5.2], 'Y': [1.1, 1.3, 5.1, 5.4]}).T.values\n\n# Run Fuzzy C-Means\ncntr, u, u0, d, jm, p, fpc = fuzz.cluster.cmeans(data, c=2, m=2.0, error=0.005, maxiter=1000, init=None)\n\nprint(f\"Partition Coefficient: {fpc:.3f}\")\nprint(\"Membership Matrix:\\n\", u)",
              steps: [
                { line: 1, annotation: "Import skfuzzy library", memory: [], output: "" },
                { line: 6, annotation: "Prepare data (transpose needed for skfuzzy)", memory: [], output: "" },
                { line: 9, annotation: "Run Fuzzy C-Means", memory: [{variable: "cntr", type: "ndarray", value: "centroids"}], output: "" },
                { line: 11, annotation: "Print Partition Coefficient", memory: [], output: "Partition Coefficient: 0.985" },
                { line: 12, annotation: "Print Membership Matrix", memory: [], output: "Membership Matrix:\n[[0.99 0.99 0.01 0.01]\n [0.01 0.01 0.99 0.99]]" }
              ]
            },
            pretest: [],
            posttest: []
          }
        }
      ]
    },
    {
      title: "WEEK 14",
      objective: "Use probabilistic models for clustering based on Gaussian distributions.",
      tutorial: "Tutorial 14: Distribution-Based Clustering",
      labTitle: "Lab 14: Expectation Maximization",
      experiments: [
        {
          id: "ml-w14-1",
          title: "Expectation Maximization (EM) Clustering",
          desc: "Demonstrate the use of Expectation Maximization (EM) based clustering algorithm.",
          expected: "Gaussian Mixture Model (GMM) fit using EM algorithm, covariances analyzed, and probabilistic clusters visualized.",
          content: {
            aim: {
              text: "To implement Expectation Maximization (EM) clustering using Gaussian Mixture Models (GMM) for a probabilistic unsupervised learning task on a given dataset using Python, to understand the two-step iterative EM procedure of computing responsibilities in the E-Step and updating model parameters in the M-Step, to study how GMM generalizes both K-Means and Fuzzy C-Means by modeling full covariance structure and mixing coefficients, to visualize Gaussian component ellipses and responsibility distributions, to perform model selection using the Bayesian Information Criterion (BIC) and Akaike Information Criterion (AIC) for choosing the optimal number of components K, to compare GMM-EM with K-Means and FCM on the same dataset, to understand the role of covariance type constraints on model complexity and cluster shape, and to analyze practical limitations including singularity, overfitting, and sensitivity to initialization in EM clustering."
            },
            theory: [
              {
                title: "1. Introduction to Probabilistic Clustering",
                body: [
                  "Both K-Means and Fuzzy C-Means are geometric clustering algorithms — they operate by minimizing distance-based objective functions without any underlying probabilistic model. While powerful and efficient they have fundamental limitations: K-Means assumes clusters are spherical and equal-sized, FCM softens assignments but still uses the same distance-based geometry, neither provides a principled statistical framework for model comparison, neither naturally handles clusters of different shapes, sizes, and orientations.",
                  "Probabilistic clustering addresses all these limitations by modeling the data as arising from a generative statistical process. The most powerful and widely used probabilistic clustering framework is the Gaussian Mixture Model optimized using the Expectation Maximization algorithm."
                ]
              },
              {
                title: "2. The Generative Model Perspective",
                body: [
                  "In the generative modeling framework we assume the observed data X was generated by the following probabilistic process:",
                  "Step 1: For each data point, randomly select a component k from K components with probability πₖ (the mixing coefficient).",
                  "Step 2: Generate the data point xᵢ by drawing from the Gaussian distribution of the selected component k: xᵢ ~ N(μₖ, Σₖ)",
                  "The clustering task is to reverse-engineer this process — given observed data X, estimate the parameters for each component k and determine which component most likely generated each data point."
                ]
              },
              {
                title: "3. Gaussian Distribution Review",
                body: [
                  "3.1 Univariate Gaussian",
                  "A single-variable Gaussian distribution with mean μ and variance σ². Symmetric bell-shaped curve centered at μ. 68% of data falls within μ ± σ, 95% within μ ± 2σ, 99.7% within μ ± 3σ.",
                  "3.2 Multivariate Gaussian",
                  "For d-dimensional data, the multivariate Gaussian with mean vector μ (d×1) and covariance matrix Σ (d×d).",
                  "3.3 Role of the Covariance Matrix",
                  "The covariance matrix Σ determines the geometric shape of the Gaussian component:",
                  "• Spherical: Same variance in all directions (Circle / Sphere)",
                  "• Diagonal: Different variance per feature, no correlation (Axis-aligned Ellipse)",
                  "• Full Σ: Captures correlations and arbitrary orientation (Arbitrary Ellipse)"
                ]
              },
              {
                title: "4. Gaussian Mixture Model (GMM)",
                body: [
                  "A Gaussian Mixture Model with K components models the data distribution as a weighted sum of K Gaussian distributions: p(x) = Σₖ₌₁ᴷ πₖ × N(x; μₖ, Σₖ).",
                  "4.1 GMM Parameters",
                  "Total parameters for full covariance GMM: Mixing coefficients (K−1), Means (K×d), Covariance matrices (K×d(d+1)/2).",
                  "4.2 Complete Data Log-Likelihood",
                  "The log-likelihood of observed data X under the GMM: log L(θ; X) = Σᵢ₌₁ⁿ log[Σₖ₌₁ᴷ πₖ × N(xᵢ; μₖ, Σₖ)]. Direct maximization is intractable. EM algorithm provides an iterative solution."
                ]
              },
              {
                title: "5. The Expectation Maximization Algorithm",
                body: [
                  "EM is a general algorithm for maximum likelihood estimation in models with latent (hidden) variables.",
                  "5.1 Latent Variable Formulation: Introduce latent variable zᵢ for each point i where zᵢ = k if point i was generated by component k.",
                  "5.2 E-Step (Compute Responsibilities): For each data point i and component k compute responsibility rᵢₖ — the posterior probability that component k generated point i.",
                  "5.3 M-Step (Update Parameters): Using computed responsibilities update all GMM parameters to maximize the expected complete-data log-likelihood.",
                  "5.4 Convergence Check: EM is guaranteed to increase or maintain the log-likelihood. Stop when log-likelihood change is below threshold ε.",
                  "5.6 Convergence Properties: EM may converge to a local maximum rather than global. Multiple random restarts are essential."
                ]
              },
              {
                title: "6. GMM vs K-Means vs FCM",
                body: [
                  "• Assignment: K-Means (Hard binary), FCM (Soft continuous), GMM-EM (Soft probabilistic responsibilities)",
                  "• Cluster Shape: K-Means/FCM (Spherical), GMM (Arbitrary elliptical with full covariance)",
                  "• Model Selection: K-Means (Elbow), FCM (PC/XB), GMM (BIC, AIC)",
                  "• Density Estimation & Outlier Detection: GMM provides full density p(x) and can detect outliers."
                ]
              },
              {
                title: "7. Covariance Type Constraints",
                body: [
                  "7.1 Full Covariance: Arbitrary ellipse with any orientation. Best for data with different shapes/orientations.",
                  "7.2 Tied Covariance: All components share the same covariance matrix. Same elliptical shape but positioned differently.",
                  "7.3 Diagonal Covariance: Axis-aligned ellipse. Best for high-dimensional data.",
                  "7.4 Spherical Covariance: Circle/Sphere. Converges to K-Means as responsibilities become binary."
                ]
              },
              {
                title: "8. Model Selection — Choosing Optimal K",
                body: [
                  "Unlike K-Means, GMM provides principled statistical model selection criteria.",
                  "8.1 Bayesian Information Criterion (BIC): BIC = −2 × log L + p × log(n). Lower is better. Log(n) penalty is stronger for large n making BIC prefer simpler models.",
                  "8.2 Akaike Information Criterion (AIC): AIC = −2 × log L + 2p. Weaker complexity penalty.",
                  "When BIC and AIC disagree, BIC is generally preferred for clustering."
                ]
              },
              {
                title: "9. Responsibilities vs FCM Memberships",
                body: [
                  "FCM memberships are derived from geometric distance ratios without statistical interpretation. GMM responsibilities are derived from Bayes theorem applied to the Gaussian model and have a direct probabilistic interpretation."
                ]
              },
              {
                title: "10. Singularity Problem in EM",
                body: [
                  "If a Gaussian component collapses onto a single data point its covariance matrix becomes singular and likelihood → ∞.",
                  "Solutions: reg_covar parameter adds a small regularization constant to the diagonal, multiple restarts (n_init), initialization with K-Means."
                ]
              },
              {
                title: "11. Advantages and Disadvantages of EM-GMM",
                body: [
                  "Advantages: Models clusters of arbitrary elliptical shape and orientation, handles clusters of different sizes, provides probabilistic responsibilities, uses BIC/AIC for principled selection, can detect outliers.",
                  "Disadvantages: Computationally expensive (O(d³)), susceptible to singularity, sensitive to initialization, may overfit with full covariance on small datasets."
                ]
              }
            ],
            procedure: [
              "Step 1: Select the Tool (Python with sklearn.mixture.GaussianMixture).",
              "Step 2: Load the Dataset.",
              "Step 3: Explore the Dataset.",
              "Step 4: Preprocess the Dataset (Feature Scaling).",
              "Step 5: Select GMM Parameters (K, covariance_type, n_init, max_iter).",
              "Step 6: Run EM Algorithm and observe iteration animation.",
              "Step 7: Analyze the Fitted GMM.",
              "Step 8: Perform K Selection using BIC and AIC.",
              "Step 9: Compare Covariance Types.",
              "Step 10: Step Through EM Iterations.",
              "Step 11: Compare with K-Means and FCM.",
              "Step 12: Evaluate Model Performance.",
              "Step 13: Outlier Detection using GMM.",
              "Step 14: Record Observations.",
              "Step 15: Attempt Post-Test."
            ],
            simulation: {
              code: "from sklearn.mixture import GaussianMixture\nimport pandas as pd\nimport numpy as np\n\n# Load Data\ndf = pd.DataFrame({'X': [1.2, 1.3, 5.1, 5.3], 'Y': [1.1, 1.2, 5.0, 5.2]})\n\n# Train GMM\ngmm = GaussianMixture(n_components=2, covariance_type='full', random_state=42)\ngmm.fit(df)\n\n# Predict\nlabels = gmm.predict(df)\nprobs = gmm.predict_proba(df)\n\nprint(f\"BIC: {gmm.bic(df):.2f}\")\nprint(f\"Converged: {gmm.converged_}\")",
              steps: [
                { line: 1, annotation: "Import GaussianMixture", memory: [], output: "" },
                { line: 6, annotation: "Load Features", memory: [{variable: "df", type: "DataFrame", value: "shape (4, 2)"}], output: "" },
                { line: 9, annotation: "Initialize GMM", memory: [{variable: "gmm", type: "GaussianMixture", value: "n_components=2"}], output: "" },
                { line: 10, annotation: "Fit the model using EM", memory: [{variable: "gmm", type: "GaussianMixture", value: "Fitted"}], output: "" },
                { line: 13, annotation: "Get hard assignments", memory: [{variable: "labels", type: "ndarray", value: "[1, 1, 0, 0]"}], output: "" },
                { line: 14, annotation: "Get soft responsibilities", memory: [{variable: "probs", type: "ndarray", value: "shape (4, 2)"}], output: "" },
                { line: 16, annotation: "Print BIC and Convergence status", memory: [], output: "BIC: -55.85\nConverged: True" }
              ]
            },
            pretest: [],
            posttest: []
          }
        }
      ]
    }
  ]
};
