import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { QuickSightClient, GenerateEmbedUrlForRegisteredUserCommand } from "@aws-sdk/client-quicksight";

const quicksightClient = new QuickSightClient({ region: process.env.AWS_REGION });

export const lambdaHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
     try {


        const awsAccountId = process.env.AWS_ACCOUNT_ID;
        const dashboardId = process.env.QUICKSIGHT_DASHBOARD_ID;
        const userArn = process.env.QUICKSIGHT_USER_ARN;
        const allowedDomains = process.env.ALLOWED_DOMAINS?.split(',') || ['http://localhost:5173']

        if (!awsAccountId || !dashboardId || !userArn) {
            throw new Error('Missing required environment variables');
        }

        const params = {
            AwsAccountId: awsAccountId,
            DashboardId: dashboardId,
            ExperienceConfiguration: {
                Dashboard: {
                    InitialDashboardId: dashboardId,
                },
            },
            UserArn: userArn,
            AllowedDomains: allowedDomains,
            SessionLifetimeInMinutes: 600,
        };

        // Call QuickSight API to generate an embed URL
        const command = new GenerateEmbedUrlForRegisteredUserCommand(params);
        // @ts-ignore
        const response = await quicksightClient.send(command);

        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            },
            body: JSON.stringify({
                embedUrl: response.EmbedUrl,
            }),
        };
    } catch (err) {
        console.error(err);
        return {
            statusCode: 500,
            body: JSON.stringify({
                message: 'Error generating QuickSight embed URL',
            }),
        };
    }
};