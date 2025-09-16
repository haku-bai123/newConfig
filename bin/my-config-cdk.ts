#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { MyConfigCdkStack } from '../lib/my-config-cdk-stack';

const app = new cdk.App();
new MyConfigCdkStack(app, 'MyConfigCdkStack');
