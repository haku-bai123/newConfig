import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as config from 'aws-cdk-lib/aws-config';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as sns from 'aws-cdk-lib/aws-sns';

export class MyConfigCdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // 1️⃣ 创建 S3 Bucket，存放 Config 快照
    const configBucket = new s3.Bucket(this, 'ConfigBucket', {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      versioned: true,
    });

    // 2️⃣ 创建 SNS Topic，用于通知（可选）
    const configTopic = new sns.Topic(this, 'ConfigTopic');

// 3️⃣ 创建 AWS Config Recorder 和 Delivery Channel（自动创建角色）
const recorder = new config.CfnConfigurationRecorder(this, 'Recorder', {
  roleArn: new cdk.CfnResource(this, 'ConfigRole', {
    type: 'AWS::IAM::Role',
    properties: {
      AssumeRolePolicyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: { Service: 'config.amazonaws.com' },
            Action: 'sts:AssumeRole',
          },
        ],
      },
     
    },
  }).getAtt('Arn').toString(),
  recordingGroup: {
    allSupported: true,
    includeGlobalResourceTypes: true,
  },
  name: 'default',
});

new config.CfnDeliveryChannel(this, 'DeliveryChannel', {
  s3BucketName: configBucket.bucketName,
  snsTopicArn: configTopic.topicArn,
  configSnapshotDeliveryProperties: {
    deliveryFrequency: 'TwentyFour_Hours',
  },
});
  }
}
