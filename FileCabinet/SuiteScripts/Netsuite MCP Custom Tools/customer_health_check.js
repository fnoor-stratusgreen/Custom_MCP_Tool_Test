/**
 * @NApiVersion 2.1
 * @NScriptType CustomTool
 */
define(['N/search', 'N/record'], (search, record) => {

    // This is the function Gemini will actually "call"
    const checkCustomerHealth = (context) => {
        const { customerId } = context;

        if (!customerId) {
            return { error: "Customer ID is required." };
        }

        // 1. Get Customer Data (Balance and Credit Limit)
        const customer = record.load({
            type: record.Type.CUSTOMER,
            id: customerId
        });

        const balance = customer.getValue('balance');
        const creditLimit = customer.getValue('creditlimit') || 0;
        const companyName = customer.getValue('companyname');

        // 2. Simple Logic: Calculate "Health"
        let status = "HEALTHY";
        let message = "Customer is in good standing.";

        if (balance > creditLimit && creditLimit > 0) {
            status = "CRITICAL";
            message = "Customer has exceeded credit limit.";
        } else if (balance > (creditLimit * 0.8) && creditLimit > 0) {
            status = "WARNING";
            message = "Customer is approaching credit limit (80% used).";
        }

        // 3. Return a clean JSON object for Gemini
        return {
            customer: companyName,
            status: status,
            details: {
                current_balance: balance,
                credit_limit: creditLimit,
                utilization: creditLimit > 0 ? ((balance / creditLimit) * 100).toFixed(2) + '%' : 'N/A'
            },
            recommendation: message
        };
    };

    return {
        checkCustomerHealth: checkCustomerHealth
    };
});