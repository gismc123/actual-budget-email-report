Using the API
warning
Many people mistake the term "API" for a HTTP and/or REST-full API. Actual does not expose HTTP endpoints that can be called. We do, however, offer a NPM package - API - that allows interacting with the product programmatically.

The API gives you full programmatic access to your data. It allows to run the UI in headless mode thus interacting with it as-if it was a user clicking around in it. If you are a developer, you can use this to import transactions from a custom source, export data to another app like Excel, or write anything you want on top of Actual.

One thing to keep in mind: Actual is not like most other apps. While your data is stored on a server, the server does not have the functionality for analyzing details of or modifying your budget. As a result, the API client contains all the code necessary to query your data and will work on a local copy. Right now, the primary use case is custom importers and exporters.

Getting Started
We provide an official Node.js client in the @actual-app/api package. Other languages are not supported at this point.

The client is open-source on GitHub along with the rest of Actual if you want to see the code.

Install it with either npm or yarn:

npm install --save @actual-app/api

yarn add @actual-app/api

Connecting to a Remote Server
Next, you'll need connect to your running server version of Actual to access your budget files.

let api = require('@actual-app/api');

(async () => {
  await api.init({
    // Budget data will be cached locally here, in subdirectories for each file.
    dataDir: '/some/path',
    // This is the URL of your running server
    serverURL: 'http://localhost:5006',
    // This is the password you use to log into the server
    password: 'hunter2',
  });

  // This is the ID from Settings → Show advanced settings → Sync ID
  await api.downloadBudget('1cfdbb80-6274-49bf-b0c2-737235a4c81f');
  // or, if you have end-to-end encryption enabled:
  await api.downloadBudget('1cfdbb80-6274-49bf-b0c2-737235a4c81f', {
    password: 'password1',
  });

  let budget = await api.getBudgetMonth('2019-10');
  console.log(budget);
  await api.shutdown();
})();

Heads up! You probably don't want to hard-code the passwords like that, especially if you'll be using Git to track your code. You can use environment variables to store the passwords instead, or read them in from a file, or request them interactively when running the script instead.

Self-Signed Https Certificates
If the serverURL is using self-signed or custom CA certificates, additional Node.js configuration will be needed for the connections to succeed.

The API communicates with the server using node-fetch, assigned to the global.fetch function. There are a few ways to get Node.js to trust the self-signed certificate.

Option 1: Point environment variable NODE_EXTRA_CA_CERTS to the path of a file containing the public certificate.
Option 2: Set environment variable NODE_TLS_REJECT_UNAUTHORIZED to 0. Not recommended if your program reaches out to any other endpoints other than the Actual server.
Options 3: Use OpenSSL CA certificates configuration for Node and add your certificate to the OpenSSL SSL_CERT_DIR. What this requires depends on your build of Node.js, and the configuration details are beyond the scope of this documentation. See the Node.js OpenSSL Strategy page for a starting point.
Writing Data Importers
If you are using another app, like YNAB or Mint, you might want to migrate your data into Actual. Right now, Actual officially supports importing YNAB4 data and importing nYNAB data (and it works very well). But if you want to import all of your data into Actual, you can write a custom importer.

Note that this is not about importing transactions. If all you want to do is add transactions from a custom source (like your bank's API), use importTransactions. In this context, a custom importer is something that takes all of your data (budgets, transactions, payees, etc) and dumps them all into a new file in Actual.

The API has a special mode for bulk importing data. In this mode, a new file is always created (you can't bulk import into an existing file), and it will run much faster than if you did it normally.

To write a custom importer, use runImport. It takes the name of the file you want to create and runs a function. Here is an example importer:

let api = require('@actual-app/api');
let data = require('my-data.json');

async function run() {
  for (let account of data.accounts) {
    let acctId = await api.createAccount(convertAccount(account));
    await api.addTransactions(
      acctId,
      data.transactions
        .filter(t => t.acctId === acctId)
        .map(convertTransaction),
    );
  }
}

api.runImport('My-Budget', run);

This is very simple, but it takes some data in my-data.json and creates all the accounts and transactions from it. Functions used to convert items (like convertAccount) are not included here. Use the reference docs to learn the shape of objects that Actual expects.

Note: it's important that addTransactions is used here. You want to use it instead of importTransactions when dumping raw data into Actual. The former will not run the reconciliation process (which deduplicates transactions), and won't create the other side of transfer transactions, and more. If you use importTransactions it may adjust your data in ways that don't match the data you're importing.

Check out the YNAB4 and YNAB5 importers to see how a real importer works.

Methods
These are the public methods that you can use. The API also exports low-level functions like init, send, disconnect, and loadBudget if you want to manually manage the connection. You can read the source to learn about those methods (search for export const lib).

init
init({ stringdataDir, stringserverURL, stringpassword, booleanverbose }) → Promise<void>

Call this before attempting to use any of the API methods. This will connect to the server using the provided password and load the budget data.

dataDir defaults to the current working directory.

If no serverURL is provided, no network connections will be made, and you'll only be able to access budget files already downloaded locally.

You can find your budget id in the "Advanced" section of the settings page.

shutdown
shutdown() → Promise<void>

Close the current budget file, and stop any other ongoing processes. It's recommended to call this before exiting your script.

utils.amountToInteger
utils.amountToInteger(numberamount) → number

Convert a currency amount (such as 123.45) represented as a floating point number to the integer format Actual uses internally (i.e. 12345).

utils.integerToAmount
utils.integerToAmount(numberamount) → number

Convert an integer amount as used internally by Actual (such as 12345) to the traditional floating point (i.e. 123.45).

API Reference
Budgets
getBudgetMonths
getBudgetMonth
setBudgetAmount
setBudgetCarryover
holdBudgetForNextMonth
resetBudgetHold
Transactions
Transaction
addTransactions
importTransactions
getTransactions
updateTransaction
deleteTransaction
Accounts
Account
getAccounts
createAccount
updateAccount
closeAccount
reopenAccount
deleteAccount
getAccountBalance
Categories
Category
getCategories
createCategory
updateCategory
deleteCategory
Category Groups
Category group
getCategoryGroups
createCategoryGroup
updateCategoryGroup
deleteCategoryGroup
Payees
Payee
getPayees
createPayee
updatePayee
deletePayee
mergePayees
Rules
ConditionOrAction
Rule
Payee rule
getRules
getPayeeRules
createRule
updateRule
deleteRule
Schedules
Schedule
RecurConfig
getSchedules
createSchedule
updateSchedule
deleteSchedule
Misc
BudgetFile
initConfig
init
shutdown
sync
runBankSync
runImport
getBudgets
loadBudget
downloadBudget
batchBudgetUpdates
runQuery
getIDByName
Types of Methods
API methods are categorized into one of four types:

get
create
update
delete
Objects may have fields specific for a type of method. For example, the payee field of a transaction is only available in a create method. This field doesn't exist in objects returned from a get method (payee_id is used instead).

Fields specific to a type of request are marked as such in the notes.

id is a special field. All objects have an id field. However, you don't need to specify an id in a create method; all create methods will return the created id back to you.

All update and delete methods take an id to specify the desired object. update takes the fields to update as a second argument — it does not take a full object. That means even if a field is required, you don't have to pass it to update. For example, a category requires the group_id field, however updateCategory(id, { name: "Food" }) is a valid call. Required means that an update can't set the field to null and a create must always contain the field.

Primitives
These are types.

Name	Type	Notes
id	string	UUID
month	string	YYYY-MM
date	string	YYYY-MM-DD
amount	integer	A currency amount is an integer representing the value without any decimal places. Usually it's value * 100, but it depends on your currency. For example, a USD amount of $120.30 would be 12030.
Budgets
getBudgetMonths
getBudgetMonths() → Promise<month[]>

getBudgetMonth
getBudgetMonth(monthmonth) → Promise<Budget>

setBudgetAmount
setBudgetAmount(monthmonth, idcategoryId, amountvalue) → Promise<null>

setBudgetCarryover
setBudgetCarryover(monthmonth, idcategoryId, boolflag) → Promise<null>

holdBudgetForNextMonth
holdBudgetForNextMonth(monthmonth, amountvalue) → Promise<null>

resetBudgetHold
resetBudgetHold(monthmonth) → Promise<null>

Transactions
Transaction
Field	Type	Required?	Notes
id	id	no	
account	id	yes	
date	date	yes	
amount	amount	no	
payee	id	no	In a create request, this overrides payee_name.
payee_name	string	no	
If given, a payee will be created with this name. If this matches an already existing payee, that payee will be used.
* Only available in a create request
imported_payee	string	no	This can be anything. Meant to represent the raw description when importing, allowing the user to see the original value.
category	id	no	
notes	string	no	
imported_id	string	no	A unique id usually given by the bank, if importing. Use this to avoid duplicate transactions.
transfer_id	string	no	If a transfer, the id of the corresponding transaction in the other account. See transfers.
cleared	boolean	no	A flag indicating if the transaction has cleared or not.
subtransactions	Transaction[]	no	
An array of subtransactions for a split transaction. See split transactions.
* Only available in a get or create request
Split Transactions
A split transaction has several sub-transactions that split the total amount across them. You can create a split transaction by specifying an array of sub-transactions in the subtransactions field.

Subtransactions can specify the following fields, and amount is the only required field:

amount
category
notes
If the amounts of the sub-transactions do not equal the total amount of the transaction, currently the API call will succeed but an error will be displayed within the app.

Transfers
Existing transfers will have the transfer_id field which points to the transaction on the other side. You should not change this or you will cause unexpected behavior. (You are allowed to set this when importing, however.)

If you want to create a transfer, use the transfer payee for the account you wish to transfer to/from. Load the payees, use the transfer_acct field of the payee to find the account you want to transfer to/from, and assign that payee to the transaction. A transfer with a transaction in both accounts will be created. (See transfer payees.)

Methods
addTransactions
addTransactions(idaccountId, Transaction[]transactions, bool?runTransfers = false, bool?learnCategories = false) → Promise<id[]>

Adds multiple transactions at once. Does not reconcile (see importTransactions). Returns an array of ids of the newly created transactions.

This method does not avoid duplicates. Use importTransactions if you want the full reconcile behavior.

This method has the following optional flags:

runTransfers: create transfers for transactions where transfer payee is given (defaults to false)
learnCategories: update Rules based on the category field in the transactions (defaults to false)
This method is mainly for custom importers that want to skip all the automatic stuff because it wants to create raw data. You probably want to use importTransactions.

importTransactions
importTransactions(idaccountId, Transaction[]transactions) → Promise<{ errors, added, updated }>

Adds multiple transactions at once, while going through the same process as importing a file or downloading transactions from a bank. In particular, all rules are run on the specified transactions before adding them. Use addTransactions instead for adding raw transactions without post-processing.

The import will "reconcile" transactions to avoid adding duplicates. Transactions with the same imported_id will never be added more than once. Otherwise, the system will match transactions with the same amount and with similar dates and payees and try to avoid duplicates. If not using imported_id you should check the results after importing.

It will also create transfers if a transfer payee is specified. See transfers.

This method returns an object with the following fields:

added: an array of ids of transactions that were added
updated: an array of ids of transactions that were updated (such as being cleared)
errors: any errors that occurred during the process (most likely a single error with no changes to transactions)
getTransactions
getTransactions(idaccountId, datestartDate, dateendDate) → Promise<Transaction[]>

Get all the transactions in accountId between the specified dates (inclusive). Returns an array of Transaction objects.

updateTransaction
updateTransaction(idid, objectfields) → Promise<null>

Update fields of a transaction. fields can specify any field described in Transaction.

deleteTransaction
deleteTransaction(idid) → Promise<null>

Delete a transaction.

Examples
// Create a transaction of $12.00. A payee of "Kroger" will be
// automatically created if it does not exist already and
// assigned to the transaction.

await importTransactions(accountId, [
  {
    date: '2019-08-20',
    amount: 1200,
    payee_name: 'Kroger',
    category: 'c179c3f4-28a6-4fbd-a54d-195cced07a80',
  },
]);

// Get all transactions in an account for the month of August
// (it doesn't matter that August 31st doesn't exist).

await getTransactions(accountId, '2019-08-01', '2019-08-31');

// Assign the "Food" category to a transaction

let categories = await getCategories();
let foodCategory = category.find(cat => cat.name === 'Food');
await updateTransaction(id, { category: foodCategory.id });

Accounts
Account
Field	Type	Required?	Notes
id	id	no	
name	string	yes	
offbudget	bool	no	Defaults to false
closed	bool	no	Defaults to false
Account Types
The account type must be one of these valid strings:

checking
savings
credit
investment
mortgage
debt
other
The account type does not affect anything currently. It's simply extra information about the account.

Closing Accounts
Avoid setting the closed property directly to close an account; instead use the closeAccount method. If the account still has money in it you will be required to specify another account to transfer the current balance to. This will help track your money correctly.

If you want to fully delete an account and remove it entirely from the system, use deleteAccount. Note that if it's an on budget account, any money coming from that account will disappear.

Methods
getAccounts
getAccounts() → Promise<Account[]>

Get all accounts. Returns an array of Account objects.

createAccount
createAccount(Accountaccount, amount?initialBalance = 0) → Promise<id>

Create an account with an initial balance of initialBalance (defaults to 0). Remember that amount has no decimal places. Returns the id of the new account.

updateAccount
updateAccount(idid, objectfields) → Promise<null>

Update fields of an account. fields can specify any field described in Account.

closeAccount
closeAccount(idid, id?transferAccountId, id?transferCategoryId) → Promise<null>

Close an account. transferAccountId and transferCategoryId are optional if the balance of the account is 0, otherwise see next paragraph.

If the account has a non-zero balance, you need to specify an account with transferAccountId to transfer the money into. If you are transferring from an on budget account to an off budget account, you can optionally specify a category with transferCategoryId to categorize the transfer transaction.

Transferring money to an off budget account needs a category because money is taken out of the budget, so it needs to come from somewhere.

If you want to simply delete an account, see deleteAccount.

reopenAccount
reopenAccount(idid) → Promise<null>

Reopen a closed account.

deleteAccount
deleteAccount(idid) → Promise<null>

Delete an account.

getAccountBalance
getAccountBalance(idid, Date?cutoff) → Promise<number>

Gets the balance for an account. If a cutoff is given, it gives the account balance as of that date. If no cutoff is given, it uses the current date as the cutoff.

Examples
// Create a savings accounts
createAccount({
  name: "Ally Savings",
  type: "savings
})

// Get all accounts

let accounts = await getAccounts();

Categories
Category
Field	Type	Required?	Notes
id	id	no	
name	string	yes	
group_id	id	yes	
is_income	bool	no	Defaults to false
Methods
getCategories
getCategories() → Promise<Category[]>

Get all categories.

createCategory
createCategory(Categorycategory) → Promise<id>

Create a category. Returns the id of the new category.

updateCategory
updateCategory(idid, objectfields) → Promise<null>

Update fields of a category. fields can specify any field described in Category.

deleteCategory
deleteCategory(idid) → Promise<null>

Delete a category.

Examples
{
  name: "Food",
  group_id: "238d4d38-a512-4e28-9bbe-e96fd5d99251"
}

Income Categories
Set is_income to true to create an income category. The group_id of the category should point to the existing income group category (currently only one ever exists, see category group).

Category Groups
Category Group
Field	Type	Required?	Notes
id	id	no	
name	string	yes	
is_income	bool	no	Defaults to false
categories	Category[]	no	
An array of categories in this group. Not valid when creating or updating a category group
Only available in a get.
{
  name: 'Bills';
}

Income Category Groups
There should only ever be one income category group,

Methods
getCategoryGroups
getCategoryGroups() → Promise<CategoryGroup[]>

Get all category groups.

createCategoryGroup
createCategoryGroup(CategoryGroupgroup) → Promise<id>

Create a category group. Returns the id of the new group.

updateCategoryGroup
updateCategoryGroup(idid, objectfields) → Promise<id>

Update fields of a category group. fields can specify any field described in CategoryGroup.

deleteCategoryGroup
deleteCategoryGroup(idid) → Promise<null>

Delete a category group.

Payees
Payee
Field	Type	Required?	Notes
id	id	no	
name	string	yes	
category	id	no	
transfer_acct	id	no	The id of the account this payee transfers to/from, if this is a transfer payee.
{
  name: "Kroger",
  category: "a1bccbd1-039e-410a-ba05-a76b97a74fc8"
}

Transfers
Transfers use payees to indicate which accounts to transfer money to/from. This lets the system use the same payee matching logic to manage transfers as well.

Each account has a corresponding "transfer payee" already created in the system. If a payee is a transfer payee, it will have the transfer_acct field set to an account id. Use this to create transfer transactions with importTransactions.

Methods
getPayees
getPayees() → Promise<Payee[]>

Get all payees.

createPayee
createPayee(Payeepayee) → Promise<id>

Create a payee. Returns the id of the new payee.

updatePayee
updatePayee(idid, objectfields) → Promise<id>

Update fields of a payee. fields can specify any field described in Payee.

deletePayee
deletePayee(idid) → Promise<null>

Delete a payee.

mergePayees
mergePayees(idtargetId, id[]mergeIds) → Promise<null>

Merge one or more payees into the target payee, retaining the name of the target.

Rules
ConditionOrAction
Field	Type	Required?	Notes
field	string	yes	
op	string	yes	
value	string	yes	
Rule
Field	Type	Required?	Notes
id	id	no	
stage	string	yes	Must be one of pre, default, or post.
conditionsOp	string	no	Must be one of and or or.
conditions	ConditionOrAction[]	no	
actions	ConditionOrAction[]	no	
Payee Rule
Field	Type	Required?	Notes
id	id	no	
payee_id	id	yes	
stage	string	yes	Must be one of pre, default, or post.
conditionsOp	string	no	Must be one of and or or.
conditions	ConditionOrAction[]	no	
actions	ConditionOrAction[]	no	
Methods
getRules
getRules() → Promise<Rule[]>

Get all rules.

getPayeeRules
getPayeeRules(idpayeeId) → Promise<PayeeRule[]>

Get all payee rules for payeeId.

createRule
createRule(Rulerule) → Promise<Rule>

Create a rule. Returns the new rule, including the id.

updateRule
updateRule(idid, objectfields) → Promise<Rule>

Update fields of a rule. fields can specify any field described in Rule. Returns the updated rule.

deleteRule
deleteRule(idid) → Promise<null>

Delete a rule.

Examples
{
  stage: 'pre',
  conditionsOp: 'and',
  conditions: [
    {
      field: 'payee',
      op: 'is',
      value: 'test-payee',
    },
  ],
  actions: [
    {
      op: 'set',
      field: 'category',
      value: 'fc3825fd-b982-4b72-b768-5b30844cf832',
    },
  ],
}

Schedule
Schedule
Field	Type	Required?	Notes
id	id	no	
name	string	no	Not mandatory but schedule names must be unique.
rule	string	no	All schedules have an associated underlying rule. Not to be supplied with a new schedule. It will be auto created. Rules can not updated to another rule. You can however edit the rule with the API above for Rule.
next_date	string	no	Next occurrence of a schedule. Not to be supplied with a new schedule.
completed	boolean	no	Not to be supplied with a new schedule.
posts_transaction	boolean	no	Whether the schedule should auto-post transactions on your behalf. Defaults to false.
payee	id | null	no	Optional; will default to null.
account	id | null	no	Optional; will default to null.
amount	number | { num1: number; num2: number }	no	Provide only one number, except if the amount uses a isbetween in amountOp, in this case num1 and 2 should be provided.
amountOp	'is' | 'isapprox' | 'isbetween'	no	Controls how amount is interpreted.
date	date | RecurConfig	yes	Mandatory field when creating a schedule. If the schedule is a single occurrence just supply the date. otherwise refer to RecurConfig details below.
RecurConfig
Field	Type	Required?	Notes
frequency	'daily' | 'weekly' | 'monthly' | 'yearly'	yes	How often the schedule repeats.
interval	number	no	The interval at which the recurrence happens. Defaults to 1 if omitted.
patterns	RecurPattern[]	no	Optional patterns to control specific dates for recurrence (e.g. certain weekdays or month days).
skipWeekend	boolean	no	If true, skips weekends when calculating recurrence dates.
start	string	yes	The ISO date string indicating the start date of the recurrence.
endMode	'never' | 'after_n_occurrences' | 'on_date'	yes	Specifies how the recurrence ends: never ends, after a number of occurrences, or on a specific date.
endOccurrences	number	no	Used when endMode is 'after_n_occurrences'. Indicates how many times it should repeat.
endDate	string	no	Used when endMode is 'on_date'. The ISO date string indicating when the recurrence should end.
weekendSolveMode	'before' | 'after'	no	If a calculated date falls on a weekend and skipWeekend is true, this controls whether the date moves to the before or after weekday.
Methods
getSchedules
getSchedules() → Promise<Schedule[]>

Get all schedules. Returns an array of Schedule objects.

createSchedule
createSchedule({ Scheduleschedule }) → Promise<id>

Create schedule based on information filled in the schedule object. Please refer to notes of schedule object for details each field.

updateSchedule
updateSchedule(idid, objectfields) → Promise<schedule>

Update fields of a rule. fields can specify any field described in Schedule. Returns the updated rule.

deleteSchedule
deleteSchedule(idid) → Promise<null>

Misc
BudgetFile
Field	Type	Required?	Notes
name	string	yes	The budget's name.
cloudFileId	string	yes	The id for the budget on the server. This is usually a UUID.
groupId	string	yes	The group id for the budget.
hasKey	boolean	yes	If the file has an encryption key.
encryptKeyId	string	no	The encryption key ID for the file, if it is encrypted.
state	string	no	Remote files have this set to "remote".
id	string	no	The local budget file's local ID.
InitConfig
Field	Type	Required?	Notes
serverURL	string	no	The URL of your Actual Budget server.
password	string	no	The password of your Actual Budget server.
dataDir	string	no	The directory to store locally cached budget files.
verbose	boolean	no	Enable/disable logging from actual internals
Methods
init
init({ InitConfigconfig }) → Promise<void>

Initializes the API by connecting to an Actual Budget server.

shutdown
shutdown() → Promise<void>

Shuts down the API. This will close any open budget and clean up any resources.

sync
sync() → Promise<void>

Synchronizes the locally cached budget files with the server's copy.

runBankSync
runBankSync({ stringaccountId }) → Promise<void>

Run the 3rd party (GoCardless, SimpleFIN) bank sync operation. This will download the transactions and insert them into the ledger.

runImport
runImport({ stringbudgetName, funcfunc }) → Promise<void>

Creates a new budget file with the given name, and then runs the custom importer function to populate it with data.

getBudgets
getBudgets() → Promise<BudgetFile[]>

Returns a list of all budget files either locally cached or on the remote server. Remote files have a state field and local files have an id field.

loadBudget
loadBudget({ stringsyncId }) → Promise<void>

Load a locally cached budget file.

downloadBudget
downloadBudget({ stringsyncId, string?password }) → Promise<void>

Load a budget file. If the file exists locally, it will load from there. Otherwise, it will download the file from the server.

batchBudgetUpdates
batchBudgetUpdates({ funcfunc }) → Promise<void>

Performs a batch of budget updates. This is useful for making multiple changes to the budget in a single call to the server.

runQuery
runQuery({ ActualQLquery }) → Promise<unknown>

Allows running any arbitrary ActualQL query on the open budget.

getIDByName
getIDByName({ stringtype, stringstring }) → Promise<string>

get the ID for any Account, Payee, Category or Schedule by providing the corresponding name. Allowed types are 'accounts', 'schedules', 'categories', 'payees'.

getServerVersion
getServerVersion() → Promise<{error?: string;} | {version: string;}>

return error or the current server versions.

ActualQL Overview
Introduction
ActualQL is a new query language introduced in 0.0.129. This allows you to query data any way you like. For example, previously we provided a filterTransactions method that let you search transactions, but its behavior was baked into the backend. You couldn't change how transactions were sorted, search certain fields specifically, or sum the total amount.

ActualQL provides a lightweight syntax for querying data. It looks like this:

q('transactions')
  .filter({
    'category.name': 'Food',
    date: '2021-02-20',
  })
  .select(['id', 'date', 'amount']);

The above query would return the id, date, and amount of all transactions with the Food category on 2021-02-20.

Currently the query language is mostly undocumented, but more docs will come soon. Most of Actual uses ActualQL, so you have access to the same functionality that Actual has.

Until we have better docs, here are few things you can do with ActualQL.

Running a Query
You construct a query with q and run it with runQuery. The result is an object with a data prop. An example:

let { q, runQuery } = require('@actual-app/api');

let { data } = await runQuery(q('transactions').select('*'));

data will be an array of all the transactions in the system.

Specify Split Transaction Behavior
Split transactions complicate things: when you sum transaction amounts, do you sum up all the subtransactions or do you just use the top-level transaction? When selecting transactions, which ones do you want?

The transactions table provides two different interfaces for transaction data to help with this. You can configure the type of data to return using options and passing a splits option:

q('transactions').select('*').options({ splits: 'inline' });

There are two different options for splits: inline or grouped*. inline is the default, and will not return the "parent" transaction of a split transaction. It will only show you subtransactions of split transaction, and the result is a flat array of transactions. This lets you sum all the amounts of transactions and by default it will ignore the "parent" transaction.

grouped always returns the full split transaction (parent and subtransaction), no matter which part of it matched a filter. The returned data is also grouped so that transactions have a subtransactions property that lists them.

These two options give you full control over how you want to handle split transactions.

* There is a third option as well, all, which returns both transactions and subtransactions in a flat list. You only need this if doing something advanced.

Searching Transactions
Calling filter applies conditions to the query; only data that matches the given filters will be returned.

The keys of a filter object are the names of the fields (see Transaction) and the values are the condition. By default, it will perform an "is equal" but you can also provide various operators. An example:

q('transactions')
  .filter({
    'category.name': 'Food',
    date: { $gte: '2021-01-01' },
  })
  .select('*');

The $gte operator on date returns transactions on or after 2021-01-01. Available operators are $eq, $lt, $lte, $gt, $gte, $ne, $oneof, $regex, $like, and $notlike.

If you pass an array to a field, it will combine the conditions with $and:

q('transactions')
  .filter({
    date: [{ $gte: '2021-01-01' }, { $lte: '2021-12-31' }],
  })
  .select('*');

This is the same query but restricts it to transactions between 2021-01-01 and 2021-12-31. This could have been written as:

q('transactions')
  .filter({
    $and: [{ date: { $gte: '2021-01-01' } }, { date: { $lte: '2021-12-31' } }],
  })
  .select('*');

$and and $or takes an array and combines multiple conditions. For example, you could get transactions on multiple dates like this:

q('transactions')
  .filter({
    $or: [{ date: '2021-01-01' }, { date: '2021-01-02' }],
  })
  .select('*');

The above will return transactions on 2021-01-01 or 2021-01-02.

ActualQL Functions
Joining Tables
You might have noticed the category.name field in the first few examples. What exactly is that field, and why can't we just use category?

The category field in transactions is an id. You can give it a specific category id to filter by that; you don't want to give it a name like Home because multiple categories can exist with the same name in different groups. By giving it a category id, you know you are getting back transactions specific to that category.

However, you often don't have a category id and want to just quickly search by category name. Using the . operator in a field name will "poke through" to the referenced table and allow you to access any fields on it. Here, we can access any fields on the categories table.

So filtering by category.name allows you to search by name instead of id. You could use any field for category; for example { 'category.is_income': true } would find all income categories.

Sorting
You can sort the results with the orderBy function:

q('transactions')
  .filter({ 'category.is_income': true })
  .select('*')
  .orderBy('category.name');

This returns transactions with an income category sorted by category name. You can also pass an array to orderBy to sort by multiple fields.

You can also change the sort order by specifying either asc or desc:

q('transactions')
  .filter({ 'category.is_income': true })
  .select('*')
  .orderBy({ 'category.name': 'desc' });

Aggregate Functions
You can specify aggregate functions in select for things like sums and counts. An example:

q('transactions')
  .filter({ 'category.name': 'Food' })
  .select({ total: { $sum: '$amount' } });

This sums up the amount of all transactions with the Food category (usually, you will filter by date too). Aggregate results must be named; here we named it total. You will get an error if you don't name it. (In the future, we may remove this restriction)

Since it's so common to select a single aggregate expression, ActualQL provides a different method for running them: calculate. The above query could be rewritten as:

q('transactions')
  .filter({ 'category.name': 'Food' })
  .calculate({ $sum: '$amount' });

Not only did we not have to name the result, data in the result will also be the summed value itself. If you use select, data will be an array with one element. The difference is that in the above you just use data, but if you used select you'd have to use data[0].total.

ActualQL Examples
Searching by Month or Year
ActualQL supports various functions to convert data, as well as the ability to convert field data. For example, saying { $month: '2021-01-01' } would come back with the month of 2021-01. But we need a way to apply that to the date field, and we use $transform for that.

This part deserves better docs, but here's a reference example you can use to search by month or year:

q('transactions')
  .filter({ date: { $transform: '$month', $eq: '2021-01' } })
  .select('*');

This would return all transactions in the month of 2021-01. We've applied the $month function to the date field and applied the condition of equaling 2021-01.

You can substitute $year to do the same thing for year.

Total Amount per Payee Between 6 Apr 2020 and 5 Apr 2021
(
  await $query(
    $q('transactions')
      .filter({
        $and: [
          { date: { $gte: '2020-04-06' } },
          { date: { $lte: '2021-04-05' } },
        ],
      })
      .groupBy('payee.name')
      .orderBy('payee.name')
      .select(['payee.name', { amount: { $sum: '$amount' } }]),
  )
).data.map(row => {
  console.log(`${row['payee.name']}: ${row.amount / 100}`);
});

Total Amount of all Transactions With Note Containing #interest (P) Between 6 Apr 2020 and 5 Apr 2021
(
  await $query(
    $q('transactions')
      .filter({
        $and: [
          { date: { $gte: '2020-04-06' } },
          { date: { $lte: '2021-04-05' } },
          { notes: { $like: '%#interest (P)%' } },
        ],
      })
      .calculate({ $sum: '$amount' }),
  )
).data / 100;

or

(
  await $query(
    $q('transactions')
      .filter({
        $and: [
          { date: { $gte: '2020-04-06' } },
          { date: { $lte: '2021-04-05' } },
          { notes: { $like: '%#interest (P)%' } },
        ],
      })
      .select({ total: { $sum: '$amount' } }),
  )
).data[0].total / 100;

Total Amount per Category Between 6 Apr 2020 and 5 Apr 2021
(
  await $query(
    $q('transactions')
      .filter({
        $and: [
          { date: { $gte: '2020-04-06' } },
          { date: { $lte: '2021-04-05' } },
        ],
      })
      .groupBy('category.name')
      .orderBy(['category.group.sort_order', 'category.sort_order'])
      .select([
        'category.group.name',
        'category.name',
        { amount: { $sum: '$amount' } },
      ]),
  )
).data.map(row => {
  console.log(
    `${row['category.group.name']}/${row['category.name']}: ${
      row.amount / 100
    }`,
  );
});