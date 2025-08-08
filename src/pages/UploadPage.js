// src/pages/UploadPage.js
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Upload, 
  Button, 
  Card, 
  Layout, 
  Typography, 
  Row, 
  Col, 
  Divider, 
  Spin,
  notification,
  Tag
} from 'antd';
import { 
  UploadOutlined, 
  FilePdfOutlined, 
  FileWordOutlined,
  LoadingOutlined 
} from '@ant-design/icons';
import './UploadPage.css';

const { Header, Content } = Layout;
const { Title, Paragraph } = Typography;

const UploadPage = () => {
  const [originalFile, setOriginalFile] = useState(null);
  const [targetFile, setTargetFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const loadingTimer = useRef(null);

  const handleCompare = () => {
    if (originalFile && targetFile) {
      // 显示加载状态
      setLoading(true);
      
      // 模拟API调用延迟
      loadingTimer.current = setTimeout(() => {
        // 在实际应用中，这里会调用API进行对比分析
        navigate('/compare');
        
        // 清除定时器
        clearTimeout(loadingTimer.current);
        setLoading(false);
      }, 2000); // 模拟2秒的API调用时间
    } else {
      notification.error({
        message: '文件未上传',
        description: '请上传原始合同和目标合同文件',
        duration: 2,
      });
    }
  };

  // 在组件卸载时清除定时器
  React.useEffect(() => {
    return () => {
      if (loadingTimer.current) {
        clearTimeout(loadingTimer.current);
      }
    };
  }, []);

  // 调用接口获取上传参数
  const getUploadParams = async (file) => {
    // const apiUrl = `https://pre-cnui.cainiao-inc.com/api/tars2/file/upload/getUploadFileScrip?fileName=${encodeURIComponent(file.name)}`;
    const apiUrl = `https://pre-cnui.cainiao-inc.com/api/tars2/file/upload/cn-contract-comparison/getUploadFileScrip?fileName=${encodeURIComponent(file.name)}`;
    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
      });
      if (!response.ok) throw new Error('获取上传参数失败');
      const result = await response.json();
      return result;
    } catch (error) {
      notification.error({
        message: '接口调用失败',
        description: error.message,
        duration: 2,
      });
      return null;
    }
  };

  // 上传文件到OSS
  const uploadFileToOSS = async (file, uploadParams) => {
    const formData = new FormData();
    formData.append('expire', uploadParams.expire);
    formData.append('ossAccessKeyId', uploadParams.ossAccessKeyId);
    formData.append('policy', uploadParams.policy);
    formData.append('signature', uploadParams.signature);
    formData.append('key', uploadParams.key);
    formData.append('success_action_status', '200');
    formData.append('file', file);

    try {
      const response = await fetch(uploadParams.host, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) throw new Error('文件上传失败');
      return true;
    } catch (error) {
      notification.error({
        message: '文件上传失败',
        description: error.message,
        duration: 2,
      });
      return false;
    }
  };

  // 处理文件上传
  const handleFileUpload = async (file, setFile) => {
    setFile(file);
    
    // 获取上传参数
    const uploadParamsResult = await getUploadParams(file);
    if (!uploadParamsResult || !uploadParamsResult.success) {
      return false;
    }
    
    // 上传文件到OSS
    const uploadSuccess = await uploadFileToOSS(file, uploadParamsResult.data);
    return uploadSuccess;
  };

  const fileUploadProps = (setFile) => ({
    beforeUpload: async (file) => {
      await handleFileUpload(file, setFile);
      return false; // 阻止自动上传
    },
    onRemove: () => {
      setFile(null);
    },
    maxCount: 1,
    accept: '.pdf,.doc,.docx',
    showUploadList: {
      showDownloadIcon: false,
    },
    disabled: loading, // 加载时禁用上传
  });

  // 获取文件类型
  const getFileType = (file) => {
    if (!file) return null;
    
    if (file.type.includes('pdf') || file.name.endsWith('.pdf')) {
      return 'pdf';
    }
    
    if (file.type.includes('word') || file.name.endsWith('.doc') || file.name.endsWith('.docx')) {
      return 'word';
    }
    
    return 'other';
  };

  const getFileIcon = (file) => {
    const fileType = getFileType(file);
    
    if (fileType === 'pdf') {
      return <FilePdfOutlined style={{ fontSize: 24, color: '#f5222d' }} />;
    }
    
    if (fileType === 'word') {
      return <FileWordOutlined style={{ fontSize: 24, color: '#1890ff' }} />;
    }
    
    return <FilePdfOutlined style={{ fontSize: 24, color: '#8c8c8c' }} />;
  };

  return (
    <Layout className="upload-layout">
      <Header className="app-header">
        <Title level={3} style={{ color: 'white', margin: 0 }}>法务合同智能对比系统</Title>
      </Header>
      
      <Content className="upload-content">
        <Card className="main-card">
          <div className="text-center">
            <Title level={2}>合同文件上传</Title>
            <Paragraph type="secondary">上传原始合同和目标合同进行智能差异对比</Paragraph>
          </div>
          
          <Divider />
          
          <Row gutter={[40, 40]} className="upload-row">
            <Col span={12}>
              <Card title="原始合同文件" className="file-upload-card">
                {originalFile ? (
                  <div className="file-preview">
                    <div className="file-icon">{getFileIcon(originalFile)}</div>
                    <div className="file-info">
                      <Title level={5} ellipsis>{originalFile.name}</Title>
                      <Paragraph type="secondary">
                        {Math.round(originalFile.size / 1024)} KB
                      </Paragraph>
                      <Tag color={getFileType(originalFile) === 'pdf' ? 'red' : 'blue'}>
                        {getFileType(originalFile).toUpperCase()}文件
                      </Tag>
                    </div>
                  </div>
                ) : (
                  <Upload.Dragger 
                    {...fileUploadProps(setOriginalFile)}
                    className="file-upload-dragger"
                  >
                    <p className="ant-upload-drag-icon">
                      <UploadOutlined style={{ fontSize: 36 }} />
                    </p>
                    <p className="ant-upload-text">点击或拖拽文件到此处上传</p>
                    <p className="ant-upload-hint">支持 PDF、Word 文档格式</p>
                  </Upload.Dragger>
                )}
                
                {originalFile && (
                  <Button 
                    onClick={() => setOriginalFile(null)}
                    className="replace-button"
                    disabled={loading}
                  >
                    更换文件
                  </Button>
                )}
              </Card>
            </Col>
            
            <Col span={12}>
              <Card title="目标合同文件" className="file-upload-card">
                {targetFile ? (
                  <div className="file-preview">
                    <div className="file-icon">{getFileIcon(targetFile)}</div>
                    <div className="file-info">
                      <Title level={5} ellipsis>{targetFile.name}</Title>
                      <Paragraph type="secondary">
                        {Math.round(targetFile.size / 1024)} KB
                      </Paragraph>
                      <Tag color={getFileType(targetFile) === 'pdf' ? 'red' : 'blue'}>
                        {getFileType(targetFile).toUpperCase()}文件
                      </Tag>
                    </div>
                  </div>
                ) : (
                  <Upload.Dragger 
                    {...fileUploadProps(setTargetFile)}
                    className="file-upload-dragger"
                  >
                    <p className="ant-upload-drag-icon">
                      <UploadOutlined style={{ fontSize: 36 }} />
                    </p>
                    <p className="ant-upload-text">点击或拖拽文件到此处上传</p>
                    <p className="ant-upload-hint">支持 PDF、Word 文档格式</p>
                  </Upload.Dragger>
                )}
                
                {targetFile && (
                  <Button 
                    onClick={() => setTargetFile(null)}
                    className="replace-button"
                    disabled={loading}
                  >
                    更换文件
                  </Button>
                )}
              </Card>
            </Col>
          </Row>
          
          <Divider />
          
          <div className="compare-button-container">
            <Spin 
              spinning={loading}
              indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />}
              tip="合同对比中..."
              size="large"
            >
              <Button 
                type="primary" 
                size="large" 
                onClick={handleCompare}
                disabled={!originalFile || !targetFile || loading}
                style={{ minWidth: 200, height: 50, fontSize: 18 }}
              >
                {loading ? '对比中...' : '开始智能对比'}
              </Button>
            </Spin>
            
            {loading && (
              <div style={{ marginTop: 16, textAlign: 'center' }}>
                <Paragraph type="secondary">
                  正在分析合同差异，请稍候...
                </Paragraph>
                <Paragraph type="secondary" style={{ fontSize: 12 }}>
                  系统正在对合同内容进行深度解析和智能比对
                </Paragraph>
              </div>
            )}
          </div>
        </Card>
      </Content>
    </Layout>
  );
};

export default UploadPage;