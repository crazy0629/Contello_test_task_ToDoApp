#!/bin/bash

# Wait for DynamoDB Local to be ready
echo "Waiting for DynamoDB Local to be ready..."
sleep 5

# Create the todos table
aws dynamodb create-table \
    --table-name todos \
    --attribute-definitions \
        AttributeName=userId,AttributeType=S \
        AttributeName=id,AttributeType=S \
    --key-schema \
        AttributeName=userId,KeyType=HASH \
        AttributeName=id,KeyType=RANGE \
    --billing-mode PAY_PER_REQUEST \
    --endpoint-url http://localhost:8000 \
    --region us-east-1 \
    --no-cli-pager

echo "DynamoDB table 'todos' created successfully!"
