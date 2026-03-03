document.addEventListener('DOMContentLoaded', function() {
    // 初始化Monaco编辑器
    let bodyEditor;
    require.config({ paths: { 'vs': 'https://cdn.jsdelivr.net/npm/monaco-editor@0.36.1/min/vs' }});
    require(['vs/editor/editor.main'], function() {
        bodyEditor = monaco.editor.create(document.getElementById('body-editor'), {
            value: '{\n    "key": "value"\n}',
            language: 'json',
            theme: 'vs-light',
            automaticLayout: true,
            minimap: { enabled: false }
        });
    });

    // 添加参数行
    document.getElementById('add-param').addEventListener('click', function() {
        addParamRow();
    });

    // 添加Header行
    document.getElementById('add-header').addEventListener('click', function() {
        addHeaderRow();
    });

    // 发送请求
    document.getElementById('send-btn').addEventListener('click', sendRequest);

    // 初始添加一行参数和Header
    addParamRow();
    addHeaderRow();

    function addParamRow(key = '', value = '') {
        const container = document.getElementById('params-container');
        const div = document.createElement('div');
        div.className = 'row mb-2 param-row';
        div.innerHTML = `
            <div class="col-md-5">
                <input type="text" class="form-control param-key" placeholder="参数名" value="${key}">
            </div>
            <div class="col-md-5">
                <input type="text" class="form-control param-value" placeholder="参数值" value="${value}">
            </div>
            <div class="col-md-2">
                <button class="btn btn-outline-danger w-100 remove-param">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;
        container.appendChild(div);
        
        // 添加删除事件
        div.querySelector('.remove-param').addEventListener('click', function() {
            if (document.querySelectorAll('.param-row').length > 1) {
                div.remove();
            }
        });
    }

    function addHeaderRow(key = '', value = '') {
        const container = document.getElementById('headers-container');
        const div = document.createElement('div');
        div.className = 'row mb-2 header-row';
        div.innerHTML = `
            <div class="col-md-5">
                <input type="text" class="form-control header-key" placeholder="Header名" value="${key}">
            </div>
            <div class="col-md-5">
                <input type="text" class="form-control header-value" placeholder="Header值" value="${value}">
            </div>
            <div class="col-md-2">
                <button class="btn btn-outline-danger w-100 remove-header">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;
        container.appendChild(div);
        
        // 添加删除事件
        div.querySelector('.remove-header').addEventListener('click', function() {
            if (document.querySelectorAll('.header-row').length > 1) {
                div.remove();
            }
        });
    }

    async function sendRequest() {
        const method = document.getElementById('method').value;
        let url = document.getElementById('url').value.trim();
        
        if (!url) {
            alert('请输入URL');
            return;
        }
        
        // 处理Query参数
        const params = {};
        document.querySelectorAll('.param-row').forEach(row => {
            const key = row.querySelector('.param-key').value.trim();
            const value = row.querySelector('.param-value').value.trim();
            if (key) {
                params[key] = value;
            }
        });
        
        // 如果有参数，添加到URL
        const queryString = Object.keys(params).map(key => 
            `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`
        ).join('&');
        
        if (queryString) {
            url += (url.includes('?') ? '&' : '?') + queryString;
        }
        
        // 处理Headers
        const headers = {};
        document.querySelectorAll('.header-row').forEach(row => {
            const key = row.querySelector('.header-key').value.trim();
            const value = row.querySelector('.header-value').value.trim();
            if (key) {
                headers[key] = value;
            }
        });
        
        // 处理请求体
        const bodyType = document.getElementById('body-type').value;
        let data = null;
        
        if (bodyType === 'raw' && bodyEditor) {
            try {
                data = JSON.parse(bodyEditor.getValue());
            } catch (e) {
                alert('JSON格式错误: ' + e.message);
                return;
            }
        } else if (bodyType === 'form-data' || bodyType === 'x-www-form-urlencoded') {
            // 这里简化处理，实际应该实现表单数据处理
            data = {};
        }
        
        // 显示加载状态
        const sendBtn = document.getElementById('send-btn');
        sendBtn.disabled = true;
        sendBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> 发送中...';
        
        const startTime = Date.now();
        
        try {
            // 确保设置Content-Type
            headers['Content-Type'] = 'application/json';
            
            const response = await axios({
                method,
                url,
                headers,
                data,
                validateStatus: function(status) {
                    return true; // 接受所有状态码
                }
            });
            
            const endTime = Date.now();
            const duration = endTime - startTime;
            
            // 更新UI
            document.getElementById('response-time').textContent = `${duration} ms`;
            
            const statusElement = document.getElementById('response-status');
            statusElement.textContent = response.status;
            statusElement.className = response.status >= 200 && response.status < 300 ? 
                'badge bg-success' : 'badge bg-danger';
            
            // 格式化响应体
            let responseBody;
            try {
                responseBody = JSON.stringify(response.data, null, 2);
            } catch {
                responseBody = response.data;
            }
            
            document.getElementById('response-body-content').innerHTML = 
                `<code class="language-json">${responseBody}</code>`;
            
            // 格式化响应头
            let headersText = '';
            for (const [key, value] of Object.entries(response.headers)) {
                headersText += `${key}: ${value}\n`;
            }
            
            document.getElementById('response-headers-content').textContent = headersText;
            
        } catch (error) {
            console.error(error);
            document.getElementById('response-status').textContent = 'Error';
            document.getElementById('response-status').className = 'badge bg-danger';
            document.getElementById('response-body-content').innerHTML = 
                `<code>请求失败: ${error.message}</code>`;
        } finally {
            // 恢复按钮状态
            sendBtn.disabled = false;
            sendBtn.innerHTML = '<i class="bi bi-send"></i> 发送';
        }
    }
});
