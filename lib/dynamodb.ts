import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand, ScanCommand, UpdateCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local',
  },
});

const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = 'todos';

export interface Todo {
  id: string;
  userId: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

// Create table if it doesn't exist (for local development)
export async function ensureTableExists() {
  try {
    const { CreateTableCommand, DescribeTableCommand } = await import('@aws-sdk/client-dynamodb');

    // Check if table exists
    try {
      await client.send(new DescribeTableCommand({ TableName: TABLE_NAME }));
      return; // Table exists
    } catch (error: any) {
      if (error.name !== 'ResourceNotFoundException') {
        throw error;
      }
    }

    // Create table
    await client.send(
      new CreateTableCommand({
        TableName: TABLE_NAME,
        KeySchema: [
          { AttributeName: 'userId', KeyType: 'HASH' },
          { AttributeName: 'id', KeyType: 'RANGE' },
        ],
        AttributeDefinitions: [
          { AttributeName: 'userId', AttributeType: 'S' },
          { AttributeName: 'id', AttributeType: 'S' },
        ],
        BillingMode: 'PAY_PER_REQUEST',
      })
    );

    console.log('DynamoDB table created successfully');
  } catch (error) {
    console.error('Error ensuring table exists:', error);
  }
}

export async function createTodo(userId: string, text: string): Promise<Todo> {
  const todo: Todo = {
    id: Date.now().toString(),
    userId,
    text,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: todo,
    })
  );

  return todo;
}

export async function getTodos(userId: string): Promise<Todo[]> {
  const result = await docClient.send(
    new ScanCommand({
      TableName: TABLE_NAME,
      FilterExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
    })
  );

  return (result.Items || []) as Todo[];
}

export async function updateTodo(userId: string, id: string, updates: Partial<Todo>): Promise<Todo> {
  const updateExpressions: string[] = [];
  const expressionAttributeValues: any = {};
  const expressionAttributeNames: any = {};

  if (updates.text !== undefined) {
    updateExpressions.push('#text = :text');
    expressionAttributeValues[':text'] = updates.text;
    expressionAttributeNames['#text'] = 'text';
  }

  if (updates.completed !== undefined) {
    updateExpressions.push('completed = :completed');
    expressionAttributeValues[':completed'] = updates.completed;
  }

  const result = await docClient.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { userId, id },
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeValues: expressionAttributeValues,
      ExpressionAttributeNames: Object.keys(expressionAttributeNames).length > 0 ? expressionAttributeNames : undefined,
      ReturnValues: 'ALL_NEW',
    })
  );

  return result.Attributes as Todo;
}

export async function deleteTodo(userId: string, id: string): Promise<void> {
  await docClient.send(
    new DeleteCommand({
      TableName: TABLE_NAME,
      Key: { userId, id },
    })
  );
}
