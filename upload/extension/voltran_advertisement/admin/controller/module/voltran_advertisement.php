<?php
namespace Opencart\Admin\Controller\Extension\VoltranAdvertisement\Module;

class VoltranAdvertisement extends \Opencart\System\Engine\Controller {
    public function index(): void {
        $this->load->language('extension/voltran_advertisement/module/voltran_advertisement');

        $this->document->setTitle($this->language->get('heading_title'));

        $this->load->model('setting/module');

        if (($this->request->server['REQUEST_METHOD'] == 'POST') && $this->validate()) {
            if (!isset($this->request->get['module_id'])) {
                $this->model_setting_module->addModule('voltran_advertisement.voltran_advertisement', $this->request->post);
            } else {
                $this->model_setting_module->editModule((int)$this->request->get['module_id'], $this->request->post);
            }

            $this->session->data['success'] = $this->language->get('text_success');

            $this->response->redirect($this->url->link('marketplace/extension', 'user_token=' . $this->session->data['user_token'] . '&type=module'));
        }

        $data['breadcrumbs'] = [];

        $data['breadcrumbs'][] = [
            'text' => $this->language->get('text_home'),
            'href' => $this->url->link('common/dashboard', 'user_token=' . $this->session->data['user_token'])
        ];

        $data['breadcrumbs'][] = [
            'text' => $this->language->get('text_extension'),
            'href' => $this->url->link('marketplace/extension', 'user_token=' . $this->session->data['user_token'] . '&type=module')
        ];

        $data['breadcrumbs'][] = [
            'text' => $this->language->get('heading_title'),
            'href' => $this->url->link('extension/voltran_advertisement/module/voltran_advertisement', 'user_token=' . $this->session->data['user_token'])
        ];

        if (!isset($this->request->get['module_id'])) {
            $data['save'] = $this->url->link('extension/voltran_advertisement/module/voltran_advertisement.save', 'user_token=' . $this->session->data['user_token']);
        } else {
            $data['save'] = $this->url->link('extension/voltran_advertisement/module/voltran_advertisement.save', 'user_token=' . $this->session->data['user_token'] . '&module_id=' . (int)$this->request->get['module_id']);
        }

        $data['back'] = $this->url->link('marketplace/extension', 'user_token=' . $this->session->data['user_token'] . '&type=module');

        if (isset($this->request->get['module_id']) && ($this->request->server['REQUEST_METHOD'] != 'POST')) {
            $module_info = $this->model_setting_module->getModule((int)$this->request->get['module_id']);
        } else {
            $module_info = [];
        }

        $fields = ['name', 'title', 'html', 'status'];

        foreach ($fields as $field) {
            if (isset($this->request->post[$field])) {
                $data[$field] = $this->request->post[$field];
            } elseif (isset($module_info[$field])) {
                $data[$field] = $module_info[$field];
            } else {
                $data[$field] = $field == 'status' ? 1 : '';
            }
        }

        $data['error_warning'] = $this->error['warning'] ?? '';
        $data['error_name'] = $this->error['name'] ?? '';
        $data['error_html'] = $this->error['html'] ?? '';

        $data['header'] = $this->load->controller('common/header');
        $data['column_left'] = $this->load->controller('common/column_left');
        $data['footer'] = $this->load->controller('common/footer');

        $this->response->setOutput($this->load->view('extension/voltran_advertisement/module/voltran_advertisement', $data));
    }

    public function save(): void {
        $this->index();
    }

    protected function validate(): bool {
        if (!$this->user->hasPermission('modify', 'extension/voltran_advertisement/module/voltran_advertisement')) {
            $this->error['warning'] = $this->language->get('error_permission');
        }

        if ((oc_strlen($this->request->post['name'] ?? '') < 3) || (oc_strlen($this->request->post['name'] ?? '') > 64)) {
            $this->error['name'] = $this->language->get('error_name');
        }

        if (trim($this->request->post['html'] ?? '') === '') {
            $this->error['html'] = $this->language->get('error_html');
        }

        return !$this->error;
    }
}
