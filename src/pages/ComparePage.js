// src/pages/ComparePage.js
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layout,
  Button,
  Switch,
  Typography,
  Row,
  Col,
  Card,
  Tree,
  Badge,
  Modal,
  message,
} from 'antd';
import {
  ArrowLeftOutlined,
  SyncOutlined,
  FileTextOutlined,
  CaretDownOutlined,
  CaretRightOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const ComparePage = () => {
  const [syncScroll, setSyncScroll] = useState(true);
  const [expandedKeys, setExpandedKeys] = useState([]); // 将在 useEffect 中初始化
  const [selectedPage, setSelectedPage] = useState(null);
  const [adoptMode, setAdoptMode] = useState(false); // 采纳模式
  const [adoptedKeys, setAdoptedKeys] = useState([]); // 已采纳的差异项 key
  const leftContainerRef = useRef(null);
  const rightContainerRef = useRef(null);
  const navigate = useNavigate();

  // 示例图片（实际可替换为真实合同页）
  const originalImages = [
    'https://www.helloimg.com/i/2025/08/07/6894474d3d19d.jpg',
    'https://www.helloimg.com/i/2025/08/07/6894474d3d19d.jpg',
    'https://www.helloimg.com/i/2025/08/07/6894474d3d19d.jpg',
    'https://www.helloimg.com/i/2025/08/07/6894474d3d19d.jpg',
    'https://www.helloimg.com/i/2025/08/07/6894474d3d19d.jpg',
  ];

  const targetImages = [
    'https://www.helloimg.com/i/2025/08/07/6894474d3d19d.jpg',
    'https://www.helloimg.com/i/2025/08/07/6894474d3d19d.jpg',
    'https://www.helloimg.com/i/2025/08/07/6894474d3d19d.jpg',
    'https://www.helloimg.com/i/2025/08/07/6894474d3d19d.jpg',
    'https://www.helloimg.com/i/2025/08/07/6894474d3d19d.jpg',
  ];

  // 差异树数据
  const diffTreeData = [
    {
      key: 'page-1',
      title: '第一页',
      page: 1,
      children: [
        { key: 'change-1-1', title: '01 "框架"被删除', type: '删除', content: '"框架"被删除' },
        { key: 'change-1-2', title: '02 "框架"被删除', type: '删除', content: '"框架"被删除' },
      ],
    },
    {
      key: 'page-2',
      title: '第二页',
      page: 2,
      children: [
        { key: 'change-2-1', title: '01 "框架"被删除', type: '删除', content: '"框架"被删除' },
        { key: 'change-2-2', title: '02 "框架"被删除', type: '删除', content: '"框架"被删除' },
        { key: 'change-2-3', title: '03 新增内容"25"', type: '增加', content: '新增内容"25"' },
        { key: 'change-2-4', title: '04 "责任"修改为"义务"', type: '修改', content: '"责任"修改为"义务"' },
      ],
    },
    {
      key: 'page-3',
      title: '第三页',
      page: 3,
      children: [
        { key: 'change-3-1', title: '01 "期限"从3年改为5年', type: '修改', content: '"期限"从3年改为5年' },
        { key: 'change-3-2', title: '02 新增"争议解决"条款', type: '增加', content: '新增"争议解决"条款' },
      ],
    },
    {
      key: 'page-4',
      title: '第四页',
      page: 4,
      children: [
        { key: 'change-4-1', title: '01 "付款方式"修改', type: '修改', content: '"付款方式"从月结改为季度结' },
      ],
    },
    {
      key: 'page-5',
      title: '第五页',
      page: 5,
      children: [
        { key: 'change-5-1', title: '01 "违约责任"计算方式修改', type: '修改', content: '"违约责任"计算方式修改' },
        { key: 'change-5-2', title: '02 删除"自动续约"条款', type: '删除', content: '删除"自动续约"条款' },
      ],
    },
  ];

  // 初始化展开所有页面节点
  useEffect(() => {
    // 提取所有页面节点的 key
    const allPageKeys = diffTreeData.map(page => page.key);
    setExpandedKeys(allPageKeys);
  }, []);

  // 同步滚动
  useEffect(() => {
    if (!syncScroll) return;

    const leftContainer = leftContainerRef.current;
    const rightContainer = rightContainerRef.current;

    const handleLeftScroll = () => (rightContainer.scrollTop = leftContainer.scrollTop);
    const handleRightScroll = () => (leftContainer.scrollTop = rightContainer.scrollTop);

    leftContainer?.addEventListener('scroll', handleLeftScroll);
    rightContainer?.addEventListener('scroll', handleRightScroll);

    return () => {
      leftContainer?.removeEventListener('scroll', handleLeftScroll);
      rightContainer?.removeEventListener('scroll', handleRightScroll);
    };
  }, [syncScroll]);

  // 滚动到指定页面（pageIndex 从 0 开始）
  const scrollToPage = (pageIndex) => {
    const leftContainer = leftContainerRef.current;
    const rightContainer = rightContainerRef.current;

    const leftPage = leftContainer?.querySelector(`#original-page-${pageIndex + 1}`);
    const rightPage = rightContainer?.querySelector(`#target-page-${pageIndex + 1}`);

    const smoothScroll = (container, element) => {
      if (!container || !element) return;

      const containerRect = container.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      const top = container.scrollTop + (elementRect.top - containerRect.top);

      container.scrollTo({ top, behavior: 'smooth' });
    };

    smoothScroll(leftContainer, leftPage);
    smoothScroll(rightContainer, rightPage);
  };

  // 处理树节点点击
  const handleTreeNodeClick = (selectedKeys, info) => {
    const { node } = info;

    // 如果在采纳模式下且点击的是页面节点，则采纳该页所有差异
    if (adoptMode && node.page) {
      const pageKey = node.key;
      const pageNode = diffTreeData.find(p => p.key === pageKey);
      
      if (pageNode && pageNode.children) {
        const pageChildrenKeys = pageNode.children.map(child => child.key);
        
        // 检查该页是否所有子项都已被采纳
        const allAdopted = pageChildrenKeys.every(key => adoptedKeys.includes(key));
        
        if (allAdopted) {
          // 如果该页所有子项都已采纳，则取消采纳
          setAdoptedKeys(prev => prev.filter(key => !pageChildrenKeys.includes(key)));
        } else {
          // 否则采纳该页所有子项（去重）
          const newAdoptedKeys = [...adoptedKeys];
          pageChildrenKeys.forEach(key => {
            if (!newAdoptedKeys.includes(key)) {
              newAdoptedKeys.push(key);
            }
          });
          setAdoptedKeys(newAdoptedKeys);
        }
      }
      return;
    }

    // 如果在采纳模式下且点击的是差异项（非页面），则进行采纳/取消
    if (adoptMode && !node.page) {
      const key = node.key;
      if (adoptedKeys.includes(key)) {
        setAdoptedKeys(adoptedKeys.filter(k => k !== key));
      } else {
        setAdoptedKeys([...adoptedKeys, key]);
      }
      return;
    }

    // 否则：处理页面跳转
    let page;
    if (node.page) {
      page = node.page;
    } else {
      const parentPage = diffTreeData.find(p =>
        p.children.some(c => c.key === node.key)
      );
      if (parentPage) page = parentPage.page;
    }

    if (page) {
      // 自动展开父节点（虽然默认已展开，但保留此逻辑以防状态变化）
      if (!node.page) {
        const parentKey = diffTreeData.find(p => p.page === page)?.key;
        if (parentKey && !expandedKeys.includes(parentKey)) {
          setExpandedKeys([...expandedKeys, parentKey]);
        }
      }

      setSelectedPage(page);
      scrollToPage(page - 1);

      // 3秒后清除高亮
      setTimeout(() => setSelectedPage(null), 3000);
    }
  };

  // 渲染树标题
  const renderTreeTitle = (node) => {
    if (node.page) {
      // 计算该页面有多少子项被采纳
      const pageNode = diffTreeData.find(p => p.key === node.key);
      let adoptedCount = 0;
      
      if (pageNode && pageNode.children) {
        adoptedCount = pageNode.children.filter(child => adoptedKeys.includes(child.key)).length;
      }
      
      return (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <Text strong>{node.title}</Text>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {adoptMode && (
              <CheckCircleOutlined 
                style={{ 
                  color: adoptedCount > 0 ? '#52c41a' : '#bfbfbf', 
                  marginRight: 6,
                  fontSize: 12
                }} 
              />
            )}
            <Badge 
              count={node.children.length} 
              style={{ 
                backgroundColor: '#ff4d4f', 
                fontSize: 12, 
                height: 20, 
                padding: '0 6px', 
                borderRadius: 10 
              }} 
            />
          </div>
        </div>
      );
    } else {
      return (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {adoptedKeys.includes(node.key) && (
            <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 6 }} />
          )}
          <Text
            style={{
              marginLeft: adoptedKeys.includes(node.key) ? 0 : 8,
              fontSize: 13,
              color: adoptedKeys.includes(node.key) ? '#52c41a' : 'inherit',
              fontWeight: adoptedKeys.includes(node.key) ? 'bold' : 'normal',
            }}
          >
            {node.title}
          </Text>
        </div>
      );
    }
  };

  // 提交处理
  const handleSubmit = () => {
    console.log('提交按钮被点击，采纳项:', adoptedKeys);

    // 构建确认内容
    const modalContent = (
      <div>
        <p>已对以下2份法务文档进行对比，并选取了 {adoptedKeys.length} 项差异：</p>
        
        {/* 显示两个PDF文档 */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          margin: '16px 0',
          padding: '12px',
          background: '#f5f5f5',
          borderRadius: '4px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <FileTextOutlined style={{ fontSize: '24px', color: '#1890ff', marginRight: '8px' }} />
            <span>原始合同.pdf</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <FileTextOutlined style={{ fontSize: '24px', color: '#52c41a', marginRight: '8px' }} />
            <span>目标合同.pdf</span>
          </div>
        </div>
        
        <p>确认已选取所需采纳的差异，并提报至法务审批流程吗？</p>
      </div>
    );

    Modal.confirm({
      title: '提交确认',
      content: modalContent,
      okText: '确认提交',
      cancelText: '取消',
      okButtonProps: { 
        style: { 
          backgroundColor: '#000000',
          borderColor: '#000000',
          color: '#ffffff'
        } 
      },
      cancelButtonProps: { 
        style: { 
          borderColor: '#000000',
          color: '#000000'
        } 
      },
      centered: true,
      onOk: () => {
        message.success('提交成功！');
        console.log('采纳的差异项 keys:', adoptedKeys);
      },
      onCancel: () => {
        console.log('提交已取消');
      }
    });
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5', position: 'relative' }}>
      {/* Header */}
      <Header style={{
        background: 'white',
        padding: '0 24px',
        boxShadow: '0 1px 4px rgba(0, 21, 41, 0.08)',
        height: 64,
        lineHeight: '64px',
      }}>
        <Row align="middle">
          <Col>
            <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} style={{ marginRight: 16 }}>
              返回
            </Button>
          </Col>
          <Col flex="auto">
            <Title level={4} style={{ margin: 0 }}>合同对比结果</Title>
          </Col>
          <Col>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {/* 采纳模式开关 */}
              <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 16, marginRight: 8 }} />
              <Text strong style={{ margin: '0 8px' }}>采纳模式</Text>
              <Switch
                checked={adoptMode}
                onChange={setAdoptMode}
                checkedChildren="开启"
                unCheckedChildren="关闭"
              />
              
              {/* 采纳计数徽章 */}
              {adoptedKeys.length > 0 && (
                <Badge count={adoptedKeys.length} style={{ marginLeft: 16, backgroundColor: '#52c41a' }} />
              )}
              
              <div style={{ width: 24 }}></div> {/* 分隔空间 */}
              
              {/* 同步滚动 */}
              <SyncOutlined style={{ color: '#1890ff', fontSize: 16, marginRight: 8 }} />
              <Text strong style={{ margin: '0 8px' }}>同步滚动</Text>
              <Switch
                checked={syncScroll}
                onChange={setSyncScroll}
                checkedChildren="开启"
                unCheckedChildren="关闭"
              />
            </div>
          </Col>
        </Row>
      </Header>

      {/* 内容区 */}
      <Content style={{ padding: 24, height: 'calc(100vh - 64px)' }}>
        <Row gutter={16} style={{ height: '100%' }}>
          {/* 左右对比区域 */}
          <Col span={20} style={{ height: '100%' }}>
            <Row gutter={16} style={{ height: '100%' }}>
              {/* 原始合同 */}
              <Col span={12} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <div style={{
                  padding: '12px 16px',
                  marginBottom: 8,
                  background: 'white',
                  borderRadius: 8,
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                }}>
                  <Text strong style={{ fontSize: 16 }}>
                    <FileTextOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                    原始合同
                  </Text>
                  <Text type="secondary" style={{ marginLeft: 8 }}>共 {originalImages.length} 页</Text>
                </div>
                <div
                  ref={leftContainerRef}
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    background: 'white',
                    padding: 16,
                    borderRadius: 8,
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                  }}
                >
                  {originalImages.map((img, index) => (
                    <div
                      key={`original-${index}`}
                      id={`original-page-${index + 1}`}
                      className="page-container"
                      style={{
                        marginBottom: 16,
                        border: selectedPage === index + 1 ? '3px solid #1890ff' : '1px solid #e8e8e8',
                        borderRadius: 4,
                        transition: 'border 0.3s ease',
                      }}
                    >
                      <img src={img} alt={`第${index + 1}页`} style={{ width: '100%', display: 'block' }} />
                    </div>
                  ))}
                </div>
              </Col>

              {/* 目标合同 */}
              <Col span={12} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <div style={{
                  padding: '12px 16px',
                  marginBottom: 8,
                  background: 'white',
                  borderRadius: 8,
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                }}>
                  <Text strong style={{ fontSize: 16 }}>
                    <FileTextOutlined style={{ marginRight: 8, color: '#52c41a' }} />
                    目标合同
                  </Text>
                  <Text type="secondary" style={{ marginLeft: 8 }}>共 {targetImages.length} 页</Text>
                </div>
                <div
                  ref={rightContainerRef}
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    background: 'white',
                    padding: 16,
                    borderRadius: 8,
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                  }}
                >
                  {targetImages.map((img, index) => (
                    <div
                      key={`target-${index}`}
                      id={`target-page-${index + 1}`}
                      className="page-container"
                      style={{
                        marginBottom: 16,
                        border: selectedPage === index + 1 ? '3px solid #1890ff' : '1px solid #e8e8e8',
                        borderRadius: 4,
                        transition: 'border 0.3s ease',
                      }}
                    >
                      <img src={img} alt={`第${index + 1}页`} style={{ width: '100%', display: 'block' }} />
                    </div>
                  ))}
                </div>
              </Col>
            </Row>
          </Col>

          {/* 右侧目录 */}
          <Col span={4} style={{ height: '100%' }}>
            <Card
              title={<Text strong style={{ fontSize: 14 }}>差异导航目录</Text>}
              bordered={false}
              headStyle={{ background: '#f0f5ff', borderBottom: '1px solid #d9d9d9', fontWeight: 600, padding: '0 12px', minHeight: 48 }}
              style={{ height: '100%', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.09)', overflow: 'hidden' }}
              bodyStyle={{ padding: 0, height: 'calc(100% - 48px)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
            >
              <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
                <Tree
                  showIcon={false}
                  showLine={false}
                  expandedKeys={expandedKeys}
                  onExpand={setExpandedKeys}
                  onSelect={handleTreeNodeClick}
                  treeData={diffTreeData}
                  titleRender={renderTreeTitle}
                  blockNode
                  defaultExpandParent
                  style={{ background: 'none' }}
                  switcherIcon={({ expanded }) => expanded ? <CaretDownOutlined style={{ fontSize: 12 }} /> : <CaretRightOutlined style={{ fontSize: 12 }} />}
                />
              </div>
            </Card>
          </Col>
        </Row>
      </Content>

      {/* 底部提交按钮 */}
      <div style={{
        width: '100%',
        background: 'white',
        padding: '16px 0',
        boxShadow: '0 -1px 4px rgba(0,21,41,0.06)',
        display: 'flex',
        justifyContent: 'center',
        position: 'absolute',
        bottom: 0,
        left: 0,
        zIndex: 10,
      }}>
        <Button type="primary" size="large" style={{ minWidth: 160 }} onClick={handleSubmit}>
          提交
        </Button>
      </div>
    </Layout>
  );
};

export default ComparePage;